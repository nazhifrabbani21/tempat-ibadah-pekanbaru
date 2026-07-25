// public/js/icons.js
// Konfigurasi warna & ikon per jenis tempat ibadah.
// Dipakai bersama oleh peta publik (map.js) dan panel admin (admin.js),
// supaya warna/ikon selalu konsisten di seluruh aplikasi.

const JENIS_CONFIG = {
  'Masjid': {
    warna: '#C0912F',
    glyph: `<path d="M4 20 A8 8 0 0 1 20 20 L20 22 L4 22 Z"/><rect x="4" y="22" width="16" height="2"/><path d="M14.5 4 A3 3 0 1 0 14.5 10 A4 4 0 1 1 14.5 4 Z"/>`,
  },
  'Gereja Protestan': {
    warna: '#3A6285',
    glyph: `<rect x="10.5" y="2" width="3" height="20"/><rect x="4" y="8" width="16" height="3"/>`,
  },
  'Gereja Katolik': {
    warna: '#8A3348',
    glyph: `<rect x="10.5" y="2" width="3" height="20"/><rect x="4" y="8" width="16" height="3"/>`,
  },
  'Vihara': {
    warna: '#C2632E',
    glyph: `<path d="M4 20 L20 20 L17 16 L7 16 Z"/><path d="M7 16 L17 16 L15 12 L9 12 Z"/><path d="M9 12 L15 12 L13 8 L11 8 Z"/><rect x="11.3" y="4" width="1.4" height="4"/><circle cx="12" cy="3.2" r="1.3"/>`,
  },
  'Klenteng': {
    warna: '#C13A2E',
    glyph: `<path d="M2 19 Q12 13 22 19 L22 21 Q12 16 2 21 Z"/><path d="M6 12.5 Q12 8.5 18 12.5 L18 14.5 Q12 11.5 6 14.5 Z"/><rect x="11.3" y="5" width="1.4" height="4"/><circle cx="12" cy="4.2" r="1.2"/>`,
  },
  'Pura': {
    warna: '#6B4A87',
    glyph: `<path d="M3 20 L3 16 L5 16 L5 13 L7 13 L7 10 L9 10 L9 20 Z"/><path d="M21 20 L21 16 L19 16 L19 13 L17 13 L17 10 L15 10 L15 20 Z"/>`,
  },
};

const JENIS_URUTAN = ['Masjid', 'Gereja Protestan', 'Gereja Katolik', 'Vihara', 'Klenteng', 'Pura'];

// Membuat markup <svg>...</svg> lengkap untuk satu jenis, dengan warna currentColor
// supaya bisa diwarnai lewat CSS `color` pada elemen pembungkusnya.
function svgIkon(jenis, opts = {}) {
  const cfg = JENIS_CONFIG[jenis];
  if (!cfg) return '';
  const size = opts.size || 24;
  const warna = opts.warna || 'currentColor';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${warna}" xmlns="http://www.w3.org/2000/svg">${cfg.glyph}</svg>`;
}

// Membuat divIcon Leaflet berbentuk pin bulat dengan ikon jenis di dalamnya.
function buatMarkerIcon(jenis, opts = {}) {
  const cfg = JENIS_CONFIG[jenis] || { warna: '#555' };
  const aktif = opts.aktif !== false;
  const ukuran = opts.ukuran || 34;
  const html = `
    <div class="peta-pin ${aktif ? '' : 'peta-pin--pudar'}" style="--pin-warna:${cfg.warna}; width:${ukuran}px; height:${ukuran}px;">
      <svg viewBox="0 0 24 24" width="${Math.round(ukuran * 0.52)}" height="${Math.round(ukuran * 0.52)}" fill="#fff" xmlns="http://www.w3.org/2000/svg">${cfg.glyph}</svg>
    </div>`;
  return L.divIcon({
    html,
    className: 'peta-pin-wrapper',
    iconSize: [ukuran, ukuran],
    iconAnchor: [ukuran / 2, ukuran],
    popupAnchor: [0, -ukuran + 4],
  });
}
