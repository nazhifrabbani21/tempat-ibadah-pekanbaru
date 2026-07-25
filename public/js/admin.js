// public/js/admin.js
// Logika panel admin: login, tabel CRUD, form tambah/edit dengan peta pemilih
// koordinat, konfirmasi hapus, dan ganti password.

(function () {
  'use strict';

  const PUSAT_PEKANBARU = [0.5071, 101.4478];

  const state = {
    user: null,
    data: [],
    pencarian: '',
    idAkanDihapus: null,
  };

  // ---------------------------------------------------------------------
  // Util
  // ---------------------------------------------------------------------
  function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function debounce(fn, delay) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  }

  let toastTimer;
  function tampilkanToast(pesan, jenis = 'sukses') {
    const el = document.getElementById('toast');
    el.textContent = pesan;
    el.className = 'toast is-visible' + (jenis === 'error' ? ' is-error' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3200);
  }

  async function apiFetch(url, opts = {}) {
    const res = await fetch(url, {
      ...opts,
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    });
    const isJson = (res.headers.get('content-type') || '').includes('application/json');
    const body = isJson ? await res.json() : null;
    if (!res.ok) {
      const pesan = (body && body.error) || `Terjadi kesalahan (${res.status})`;
      throw new Error(pesan);
    }
    return body;
  }

  // ---------------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------------
  async function cekSesi() {
    try {
      const { user } = await apiFetch('/api/auth/me');
      state.user = user;
      tampilkanDashboard();
    } catch {
      tampilkanLogin();
    }
  }

  function tampilkanLogin() {
    document.getElementById('login-view').style.display = 'flex';
    document.getElementById('dashboard-view').hidden = true;
    document.getElementById('topbar-right').innerHTML = '';
  }

  function tampilkanDashboard() {
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('dashboard-view').hidden = false;
    document.getElementById('topbar-right').innerHTML = `
      <span style="font-size:13.5px; color:var(--color-ink-soft); margin-right:4px;">Halo, <b style="color:var(--color-ink)">${escapeHtml(state.user.nama_lengkap || state.user.username)}</b></span>
      <button type="button" class="btn btn--outline btn--sm" id="btn-ganti-password">Ganti Password</button>
      <a href="/" class="btn btn--outline btn--sm">Lihat Peta</a>
      <button type="button" class="btn btn--ghost btn--sm" id="btn-logout">Keluar</button>
    `;
    document.getElementById('btn-logout').addEventListener('click', logout);
    document.getElementById('btn-ganti-password').addEventListener('click', () => bukaModal('password-overlay'));
    muatDataTabel();
  }

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    errEl.classList.remove('is-visible');
    const btn = document.getElementById('login-submit');
    btn.disabled = true;
    try {
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      const hasil = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      state.user = hasil.user;
      document.getElementById('login-form').reset();
      tampilkanDashboard();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.add('is-visible');
    } finally {
      btn.disabled = false;
    }
  });

  async function logout() {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    state.user = null;
    tampilkanLogin();
  }

  // ---------------------------------------------------------------------
  // Tabel data
  // ---------------------------------------------------------------------
  async function muatDataTabel() {
    const qs = state.pencarian ? `?search=${encodeURIComponent(state.pencarian)}` : '';
    const hasil = await apiFetch(`/api/tempat-ibadah${qs}`);
    state.data = hasil.data;
    renderTabel();
  }

  function renderTabel() {
    document.getElementById('dashboard-meta').textContent = `Menampilkan ${state.data.length} tempat ibadah`;
    const tbody = document.getElementById('data-table-body');

    if (state.data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5"><div class="table-empty">Tidak ada data yang cocok.</div></td></tr>`;
      return;
    }

    tbody.innerHTML = state.data.map((t) => {
      const cfg = JENIS_CONFIG[t.jenis];
      return `
        <tr>
          <td class="col-nama">${escapeHtml(t.nama)}</td>
          <td><span class="badge" style="--cat-color:${cfg.warna}">${svgIkon(t.jenis, { size: 10, warna: '#fff' })}${escapeHtml(t.jenis)}</span></td>
          <td>${escapeHtml(t.kecamatan || '—')}</td>
          <td class="col-alamat" title="${escapeHtml(t.alamat)}">${escapeHtml(t.alamat)}</td>
          <td class="col-aksi">
            <button type="button" class="btn btn--outline btn--sm" data-edit="${t.id}">Ubah</button>
            <button type="button" class="btn btn--danger btn--sm" data-hapus="${t.id}">Hapus</button>
          </td>
        </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => bukaFormEdit(Number(b.dataset.edit))));
    tbody.querySelectorAll('[data-hapus]').forEach((b) => b.addEventListener('click', () => bukaKonfirmasiHapus(Number(b.dataset.hapus))));
  }

  document.getElementById('admin-search').addEventListener('input', debounce((e) => {
    state.pencarian = e.target.value.trim();
    muatDataTabel();
  }, 250));

  // ---------------------------------------------------------------------
  // Modal generik (buka/tutup)
  // ---------------------------------------------------------------------
  function bukaModal(id) { document.getElementById(id).classList.add('is-open'); }
  function tutupModal(id) { document.getElementById(id).classList.remove('is-open'); }

  document.querySelectorAll('.modal-overlay').forEach((ov) => {
    ov.addEventListener('click', (e) => { if (e.target === ov) tutupModal(ov.id); });
  });

  // ---------------------------------------------------------------------
  // Form tambah / edit + peta pemilih koordinat
  // ---------------------------------------------------------------------
  let miniMap, miniMarker;

  function pastikanMiniMapSiap() {
    if (miniMap) return;
    miniMap = L.map('mini-map', { attributionControl: false }).setView(PUSAT_PEKANBARU, 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(miniMap);
    miniMarker = L.marker(PUSAT_PEKANBARU, { draggable: true }).addTo(miniMap);

    miniMarker.on('dragend', () => {
      const { lat, lng } = miniMarker.getLatLng();
      document.getElementById('f-lat').value = lat.toFixed(6);
      document.getElementById('f-lng').value = lng.toFixed(6);
    });
    miniMap.on('click', (e) => {
      miniMarker.setLatLng(e.latlng);
      document.getElementById('f-lat').value = e.latlng.lat.toFixed(6);
      document.getElementById('f-lng').value = e.latlng.lng.toFixed(6);
    });
  }

  function pindahkanMiniMarker(lat, lng, zoom) {
    pastikanMiniMapSiap();
    const posisi = [lat, lng];
    miniMarker.setLatLng(posisi);
    miniMap.setView(posisi, zoom || 14);
    setTimeout(() => miniMap.invalidateSize(), 60);
  }

  ['f-lat', 'f-lng'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      const lat = parseFloat(document.getElementById('f-lat').value);
      const lng = parseFloat(document.getElementById('f-lng').value);
      if (!Number.isNaN(lat) && !Number.isNaN(lng) && miniMap) {
        miniMarker.setLatLng([lat, lng]);
        miniMap.panTo([lat, lng]);
      }
    });
  });

  function resetForm() {
    document.getElementById('tempat-form').reset();
    document.getElementById('f-id').value = '';
    document.getElementById('form-error').classList.remove('is-visible');
  }

  function bukaFormTambah() {
    resetForm();
    document.getElementById('form-title').textContent = 'Tambah Tempat Ibadah';
    bukaModal('form-overlay');
    setTimeout(() => pindahkanMiniMarker(PUSAT_PEKANBARU[0], PUSAT_PEKANBARU[1], 12), 50);
  }

  function bukaFormEdit(id) {
    const t = state.data.find((x) => x.id === id);
    if (!t) return;
    resetForm();
    document.getElementById('form-title').textContent = 'Ubah Tempat Ibadah';
    document.getElementById('f-id').value = t.id;
    document.getElementById('f-nama').value = t.nama;
    document.getElementById('f-jenis').value = t.jenis;
    document.getElementById('f-kecamatan').value = t.kecamatan || '';
    document.getElementById('f-alamat').value = t.alamat;
    document.getElementById('f-lat').value = t.latitude;
    document.getElementById('f-lng').value = t.longitude;
    document.getElementById('f-kontak').value = t.kontak || '';
    document.getElementById('f-jam').value = t.jam_operasional || '';
    document.getElementById('f-deskripsi').value = t.deskripsi || '';
    bukaModal('form-overlay');
    setTimeout(() => pindahkanMiniMarker(t.latitude, t.longitude, 15), 50);
  }

  document.getElementById('btn-tambah').addEventListener('click', bukaFormTambah);
  document.getElementById('form-close').addEventListener('click', () => tutupModal('form-overlay'));
  document.getElementById('form-batal').addEventListener('click', () => tutupModal('form-overlay'));

  document.getElementById('tempat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('form-error');
    errEl.classList.remove('is-visible');

    const id = document.getElementById('f-id').value;
    const payload = {
      nama: document.getElementById('f-nama').value.trim(),
      jenis: document.getElementById('f-jenis').value,
      kecamatan: document.getElementById('f-kecamatan').value.trim(),
      alamat: document.getElementById('f-alamat').value.trim(),
      latitude: document.getElementById('f-lat').value,
      longitude: document.getElementById('f-lng').value,
      kontak: document.getElementById('f-kontak').value.trim(),
      jam_operasional: document.getElementById('f-jam').value.trim(),
      deskripsi: document.getElementById('f-deskripsi').value.trim(),
    };

    const btn = document.getElementById('form-submit');
    btn.disabled = true;
    try {
      if (id) {
        await apiFetch(`/api/tempat-ibadah/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        tampilkanToast('Data berhasil diperbarui.');
      } else {
        await apiFetch('/api/tempat-ibadah', { method: 'POST', body: JSON.stringify(payload) });
        tampilkanToast('Tempat ibadah baru berhasil ditambahkan.');
      }
      tutupModal('form-overlay');
      muatDataTabel();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.add('is-visible');
    } finally {
      btn.disabled = false;
    }
  });

  // ---------------------------------------------------------------------
  // Hapus
  // ---------------------------------------------------------------------
  function bukaKonfirmasiHapus(id) {
    const t = state.data.find((x) => x.id === id);
    if (!t) return;
    state.idAkanDihapus = id;
    document.getElementById('confirm-nama').textContent = t.nama;
    bukaModal('confirm-overlay');
  }

  document.getElementById('confirm-batal').addEventListener('click', () => tutupModal('confirm-overlay'));
  document.getElementById('confirm-hapus').addEventListener('click', async () => {
    const btn = document.getElementById('confirm-hapus');
    btn.disabled = true;
    try {
      await apiFetch(`/api/tempat-ibadah/${state.idAkanDihapus}`, { method: 'DELETE' });
      tutupModal('confirm-overlay');
      tampilkanToast('Data berhasil dihapus.');
      muatDataTabel();
    } catch (err) {
      tampilkanToast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  });

  // ---------------------------------------------------------------------
  // Ganti password
  // ---------------------------------------------------------------------
  document.getElementById('password-close').addEventListener('click', () => tutupModal('password-overlay'));
  document.getElementById('password-batal').addEventListener('click', () => tutupModal('password-overlay'));

  document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('password-error');
    errEl.classList.remove('is-visible');
    try {
      await apiFetch('/api/auth/ganti-password', {
        method: 'POST',
        body: JSON.stringify({
          password_lama: document.getElementById('pw-lama').value,
          password_baru: document.getElementById('pw-baru').value,
        }),
      });
      document.getElementById('password-form').reset();
      tutupModal('password-overlay');
      tampilkanToast('Password berhasil diganti.');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.add('is-visible');
    }
  });

  // ---------------------------------------------------------------------
  // Mulai
  // ---------------------------------------------------------------------
  cekSesi();
})();
