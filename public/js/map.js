// public/js/map.js
// Logika halaman peta publik: memuat data dari API, menampilkan marker + daftar,
// filter jenis/kecamatan/pencarian, dan lokasi pengguna.

(function () {
  'use strict';

  const PUSAT_PEKANBARU = [0.5071, 101.4478];

  // ---------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------
  const state = {
    semuaData: [],       // seluruh data dari server (bisa sudah berisi jarak_km jika lokasi aktif)
    jenisAktif: new Set(JENIS_URUTAN), // semua jenis aktif di awal
    kecamatan: '',
    pencarian: '',
    lokasiUser: null,    // {lat, lng} kalau user mengaktifkan lokasi
    idTerpilih: null,
  };

  // ---------------------------------------------------------------------
  // Peta
  // ---------------------------------------------------------------------
  const map = L.map('map', { zoomControl: false, attributionControl: true }).setView(PUSAT_PEKANBARU, 12);

  L.control.zoom({ position: 'bottomright' }).addTo(map);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
  }).addTo(map);

  const clusterGroup = L.markerClusterGroup({
    maxClusterRadius: 46,
    spiderfyOnMaxZoom: true,
    iconCreateFunction: function (cluster) {
      const jumlah = cluster.getChildCount();
      return L.divIcon({
        html: `<div>${jumlah}</div>`,
        className: 'marker-cluster-custom',
        iconSize: [40, 40],
      });
    },
  });
  map.addLayer(clusterGroup);

  const markerById = new Map();

  // ---------------------------------------------------------------------
  // Util
  // ---------------------------------------------------------------------
  function urlRute(lat, lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }

  function formatJarak(km) {
    if (km == null) return '';
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(1)} km`;
  }

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function debounce(fn, delay) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }

  // ---------------------------------------------------------------------
  // Ambil data dari API
  // ---------------------------------------------------------------------
  async function muatData(params = {}) {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`/api/tempat-ibadah${qs ? '?' + qs : ''}`);
    if (!res.ok) throw new Error('Gagal memuat data tempat ibadah.');
    const json = await res.json();
    return json.data;
  }

  async function muatStatistik() {
    const res = await fetch('/api/tempat-ibadah/statistik');
    return res.json();
  }

  async function muatKecamatan() {
    const res = await fetch('/api/tempat-ibadah/kecamatan');
    return res.json();
  }

  // ---------------------------------------------------------------------
  // Render: legenda / filter jenis
  // ---------------------------------------------------------------------
  function renderFilterList(perJenis) {
    const wadah = document.getElementById('filter-list');
    wadah.innerHTML = '';
    JENIS_URUTAN.forEach((jenis) => {
      const cfg = JENIS_CONFIG[jenis];
      const jumlah = (perJenis && perJenis[jenis]) || 0;
      const label = document.createElement('label');
      label.className = 'filter-item';
      label.style.setProperty('--cat-color', cfg.warna);
      label.innerHTML = `
        <input type="checkbox" data-jenis="${escapeHtml(jenis)}" ${state.jenisAktif.has(jenis) ? 'checked' : ''} />
        <span class="filter-item__icon">${svgIkon(jenis, { size: 13, warna: '#fff' })}</span>
        <span class="filter-item__label">${escapeHtml(jenis)}</span>
        <span class="filter-item__count">${jumlah}</span>
      `;
      wadah.appendChild(label);
    });

    wadah.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const jenis = cb.dataset.jenis;
        if (cb.checked) state.jenisAktif.add(jenis);
        else state.jenisAktif.delete(jenis);
        renderSemua();
      });
    });
  }

  function renderKecamatanSelect(daftar) {
    const sel = document.getElementById('kecamatan-select');
    const nilaiSekarang = sel.value;
    sel.innerHTML = '<option value="">Semua kecamatan</option>';
    daftar.forEach((k) => {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = k;
      sel.appendChild(opt);
    });
    sel.value = nilaiSekarang;
  }

  function renderStatStrip(statistik) {
    const wadah = document.getElementById('stat-strip');
    const top3 = Object.entries(statistik.per_jenis)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    wadah.innerHTML = `
      <div class="stat-strip__item"><b>${statistik.total}</b><span>Total</span></div>
      ${top3.map(([jenis, n]) => `<div class="stat-strip__item"><b>${n}</b><span>${escapeHtml(jenis.replace('Gereja ', ''))}</span></div>`).join('')}
    `;
  }

  // ---------------------------------------------------------------------
  // Filter client-side (jenis, kecamatan, pencarian sudah difilter server
  // saat fetch; jenisAktif difilter di sisi klien supaya checkbox instan)
  // ---------------------------------------------------------------------
  function dataTerfilterJenis() {
    return state.semuaData.filter((t) => state.jenisAktif.has(t.jenis));
  }

  // ---------------------------------------------------------------------
  // Render: daftar kartu
  // ---------------------------------------------------------------------
  function renderList(data) {
    const wadah = document.getElementById('list-container');
    document.getElementById('list-title').textContent = `Daftar Tempat Ibadah (${data.length})`;

    if (data.length === 0) {
      wadah.innerHTML = `
        <div class="list-empty">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <div>Tidak ada tempat ibadah yang cocok.<br/>Coba ubah filter atau kata kunci pencarian.</div>
        </div>`;
      return;
    }

    wadah.innerHTML = data.map((t) => {
      const cfg = JENIS_CONFIG[t.jenis];
      return `
        <div class="card ${state.idTerpilih === t.id ? 'is-selected' : ''}" style="--cat-color:${cfg.warna}" data-id="${t.id}">
          <div class="card__icon">${svgIkon(t.jenis, { size: 18, warna: '#fff' })}</div>
          <div class="card__body">
            <div class="card__name">${escapeHtml(t.nama)}</div>
            <div class="card__addr">${escapeHtml(t.alamat)}</div>
            <div class="card__meta">
              <span>${escapeHtml(t.kecamatan || '')}</span>
              ${t.jarak_km != null ? `<span class="card__dist">• ${formatJarak(t.jarak_km)}</span>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');

    wadah.querySelectorAll('.card').forEach((el) => {
      el.addEventListener('click', () => {
        const id = Number(el.dataset.id);
        pilihTempat(id, { tutupSidebarMobile: true });
      });
    });
  }

  // ---------------------------------------------------------------------
  // Render: marker peta
  // ---------------------------------------------------------------------
  function bangunPopupHtml(t) {
    const cfg = JENIS_CONFIG[t.jenis];
    return `
      <div class="popup">
        <div class="popup__head">
          <div class="popup__icon" style="--cat-color:${cfg.warna}">${svgIkon(t.jenis, { size: 15, warna: '#fff' })}</div>
          <div>
            <div class="popup__title">${escapeHtml(t.nama)}</div>
            <div class="popup__jenis" style="color:${cfg.warna}">${escapeHtml(t.jenis)}</div>
          </div>
        </div>
        <div class="popup__body">
          ${escapeHtml(t.alamat)}
          ${t.jam_operasional ? `<div class="popup__row">🕒 ${escapeHtml(t.jam_operasional)}</div>` : ''}
        </div>
        <div class="popup__actions">
          <button type="button" class="btn btn--outline" data-detail="${t.id}">Detail</button>
          <a class="btn btn--primary" href="${urlRute(t.latitude, t.longitude)}" target="_blank" rel="noopener">Rute</a>
        </div>
      </div>`;
  }

  function renderMarkers(data) {
    clusterGroup.clearLayers();
    markerById.clear();

    data.forEach((t) => {
      const marker = L.marker([t.latitude, t.longitude], { icon: buatMarkerIcon(t.jenis) });
      marker.bindPopup(bangunPopupHtml(t), { closeButton: true, maxWidth: 260 });
      marker.on('popupopen', (e) => {
        const btn = e.popup.getElement().querySelector('[data-detail]');
        if (btn) btn.addEventListener('click', () => bukaDetailModal(t));
      });
      marker.on('click', () => { state.idTerpilih = t.id; renderList(dataTerfilterUntukTampilan()); });
      clusterGroup.addLayer(marker);
      markerById.set(t.id, marker);
    });
  }

  function dataTerfilterUntukTampilan() {
    let data = dataTerfilterJenis();
    return data;
  }

  function pilihTempat(id, opts = {}) {
    state.idTerpilih = id;
    const t = state.semuaData.find((x) => x.id === id);
    if (!t) return;
    const marker = markerById.get(id);

    map.flyTo([t.latitude, t.longitude], Math.max(map.getZoom(), 15), { duration: 0.6 });
    if (marker) {
      clusterGroup.zoomToShowLayer(marker, () => {
        marker.openPopup();
      });
    }
    renderList(dataTerfilterUntukTampilan());

    if (opts.tutupSidebarMobile && window.matchMedia('(max-width: 880px)').matches) {
      document.getElementById('sidebar').classList.remove('is-open');
    }
  }

  // ---------------------------------------------------------------------
  // Modal detail lengkap
  // ---------------------------------------------------------------------
  function bukaDetailModal(t) {
    const cfg = JENIS_CONFIG[t.jenis];
    const overlay = document.getElementById('detail-overlay');
    const modal = document.getElementById('detail-modal');
    modal.innerHTML = `
      <div class="modal__head">
        <h2>${escapeHtml(t.nama)}</h2>
        <button type="button" class="modal__close" id="detail-close" aria-label="Tutup">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="modal__body">
        <div class="detail-badge-row">
          <span class="badge" style="--cat-color:${cfg.warna}">${svgIkon(t.jenis, { size: 11, warna: '#fff' })}${escapeHtml(t.jenis)}</span>
          ${t.rating ? `<span style="font-size:12.5px;color:var(--color-ink-soft)">★ ${t.rating.toFixed(1)}</span>` : ''}
        </div>
        <div class="detail-rows">
          <div class="detail-row">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <div><div class="detail-row__label">Alamat</div><div class="detail-row__value">${escapeHtml(t.alamat)}${t.kecamatan ? `, Kec. ${escapeHtml(t.kecamatan)}` : ''}</div></div>
          </div>
          ${t.jam_operasional ? `
          <div class="detail-row">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <div><div class="detail-row__label">Jam Operasional</div><div class="detail-row__value">${escapeHtml(t.jam_operasional)}</div></div>
          </div>` : ''}
          ${t.kontak ? `
          <div class="detail-row">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <div><div class="detail-row__label">Kontak</div><div class="detail-row__value">${escapeHtml(t.kontak)}</div></div>
          </div>` : ''}
        </div>
        ${t.deskripsi ? `<div class="detail-desc">${escapeHtml(t.deskripsi)}</div>` : ''}
      </div>
      <div class="modal__foot">
        <button type="button" class="btn btn--outline" id="detail-fokus-peta">Lihat di Peta</button>
        <a class="btn btn--primary" href="${urlRute(t.latitude, t.longitude)}" target="_blank" rel="noopener">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
          Rute ke Sini
        </a>
      </div>
    `;
    overlay.classList.add('is-open');
    document.getElementById('detail-close').addEventListener('click', tutupDetailModal);
    document.getElementById('detail-fokus-peta').addEventListener('click', () => {
      tutupDetailModal();
      pilihTempat(t.id);
    });
  }

  function tutupDetailModal() {
    document.getElementById('detail-overlay').classList.remove('is-open');
  }

  document.getElementById('detail-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'detail-overlay') tutupDetailModal();
  });

  // ---------------------------------------------------------------------
  // Render gabungan (dipanggil tiap kali filter jenis berubah, secara instan)
  // ---------------------------------------------------------------------
  function renderSemua() {
    const data = dataTerfilterJenis();
    renderList(data);
    renderMarkers(data);
  }

  // ---------------------------------------------------------------------
  // Ambil ulang dari server saat kecamatan / pencarian / lokasi berubah
  // ---------------------------------------------------------------------
  async function muatUlangDariServer() {
    const params = {};
    if (state.kecamatan) params.kecamatan = state.kecamatan;
    if (state.pencarian) params.search = state.pencarian;
    if (state.lokasiUser) {
      params.lat = state.lokasiUser.lat;
      params.lng = state.lokasiUser.lng;
    }
    state.semuaData = await muatData(params);
    renderSemua();
  }

  // ---------------------------------------------------------------------
  // Event listeners
  // ---------------------------------------------------------------------
  document.getElementById('search-input').addEventListener('input', debounce((e) => {
    state.pencarian = e.target.value.trim();
    muatUlangDariServer();
  }, 250));

  document.getElementById('kecamatan-select').addEventListener('change', (e) => {
    state.kecamatan = e.target.value;
    muatUlangDariServer();
  });

  document.getElementById('btn-reset-filter').addEventListener('click', () => {
    state.jenisAktif = new Set(JENIS_URUTAN);
    renderFilterList(statistikTerakhir ? statistikTerakhir.per_jenis : null);
    renderSemua();
  });

  const btnLokasi = document.getElementById('btn-lokasi');
  btnLokasi.addEventListener('click', () => {
    if (state.lokasiUser) {
      // matikan lokasi
      state.lokasiUser = null;
      btnLokasi.classList.remove('is-active');
      document.getElementById('btn-lokasi-label').textContent = 'Gunakan lokasi saya';
      muatUlangDariServer();
      return;
    }
    if (!navigator.geolocation) {
      alert('Perangkat/browser ini tidak mendukung fitur lokasi.');
      return;
    }
    document.getElementById('btn-lokasi-label').textContent = 'Mencari lokasi…';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.lokasiUser = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        btnLokasi.classList.add('is-active');
        document.getElementById('btn-lokasi-label').textContent = 'Lokasi aktif (terurut jarak)';
        L.marker([state.lokasiUser.lat, state.lokasiUser.lng], {
          icon: L.divIcon({
            html: '<div style="width:16px;height:16px;border-radius:50%;background:#2E7DD1;border:3px solid #fff;box-shadow:0 0 0 4px rgba(46,125,209,0.25)"></div>',
            className: '', iconSize: [16, 16], iconAnchor: [8, 8],
          }),
        }).addTo(map).bindPopup('Lokasi Anda');
        map.setView([state.lokasiUser.lat, state.lokasiUser.lng], 13);
        muatUlangDariServer();
      },
      () => {
        document.getElementById('btn-lokasi-label').textContent = 'Gunakan lokasi saya';
        alert('Tidak bisa mengambil lokasi. Pastikan izin lokasi diaktifkan di browser.');
      }
    );
  });

  document.getElementById('sidebar-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('is-open');
  });

  // ---------------------------------------------------------------------
  // Inisialisasi
  // ---------------------------------------------------------------------
  let statistikTerakhir = null;

  async function init() {
    try {
      const [data, statistik, kecamatanList] = await Promise.all([
        muatData(),
        muatStatistik(),
        muatKecamatan(),
      ]);
      state.semuaData = data;
      statistikTerakhir = statistik;

      renderFilterList(statistik.per_jenis);
      renderKecamatanSelect(kecamatanList);
      renderStatStrip(statistik);
      renderSemua();
    } catch (err) {
      console.error(err);
      document.getElementById('list-container').innerHTML =
        `<div class="list-empty">Gagal memuat data. Pastikan server backend berjalan.<br/><span style="font-family:var(--font-mono);font-size:11px">${escapeHtml(err.message)}</span></div>`;
    }
  }

  init();
})();
