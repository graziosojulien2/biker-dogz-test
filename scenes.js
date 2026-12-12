/* BIKER DOGZ — décors des épreuves, tracés et icônes de surface (dessinés en SVG) */
(function (G) {
'use strict';
const PATHS = {
  straight: 'M10 40 L190 40',
  short: 'M30 40 L170 40',
  zigzag: 'M10 70 L50 22 L90 64 L130 16 L190 52',
  wave: 'M10 40 C30 8 50 72 70 40 S110 8 130 40 S170 72 190 40',
  curvy: 'M10 62 C50 8 80 74 120 30 S172 8 190 52',
  grid: 'M10 70 L62 70 L62 28 L120 28 L120 60 L190 60',
  loop: 'M48 64 C12 64 12 16 48 16 L152 16 C188 16 188 64 152 64 Z',
  bumpy: 'M10 46 Q30 32 50 46 T90 46 T130 46 T170 46 L190 46',
  rise: 'M10 70 C80 66 120 40 190 12',
};
const ICONS = {
  sec: ['Sec', '#f2b632', '<circle cx="8" cy="8" r="3.5"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" stroke-width="1.4" stroke="currentColor"/>'],
  pluie: ['Pluie', '#4aa3ff', '<path d="M4 7a4 4 0 0 1 8 0 3 3 0 0 1 0 6H4a3 3 0 0 1 0-6z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 14l-1 2M9 14l-1 2" stroke="currentColor" stroke-width="1.4"/>'],
  neige: ['Neige', '#cfe8ff', '<path d="M8 1v14M2 4.5l12 7M2 11.5l12-7" stroke="currentColor" stroke-width="1.4"/>'],
  nuit: ['Nuit', '#9b8cff', '<path d="M11 2a6 6 0 1 0 3 10A5 5 0 0 1 11 2z" fill="currentColor"/>'],
  bitume: ['Bitume', '#b8a990', '<rect x="1" y="6" width="14" height="5" rx="1" fill="currentColor"/><path d="M4 8.5h2M9 8.5h2" stroke="#000" stroke-width="1.2"/>'],
  terre: ['Terre', '#c8a36a', '<path d="M1 12c3-4 5-4 7-1s4 2 7-2v5H1z" fill="currentColor"/>'],
  paves: ['Pavés', '#a7b0ba', '<path d="M1 4h6v4H1zM9 4h6v4H9zM4 9h6v4H4z" fill="currentColor"/>'],
  neige2: ['Verglas', '#bfe3ff', '<path d="M2 12h12M4 9l2 3M8 8l2 4M12 9l-1 3" stroke="currentColor" stroke-width="1.4"/>'],
};
const icon = k => { const i = ICONS[k]; return i ? `<span class="sfi" style="color:${i[1]}"><svg viewBox="0 0 16 16" width="15" height="15" fill="none">${i[2]}</svg>${i[0]}</span>` : ''; };
let uid = 0;
function scene(kind) {
  const id = 'g' + (++uid);
  const sky = { strip: ['#5aa3d8', '#f4d9a8'], mountain: ['#6fa6d6', '#dfe9f2'], circuit: ['#7fb6e0', '#eaf2dc'], dirt: ['#d9a35f', '#f3dcb0'], cityrain: ['#3b4756', '#7b8794'], city: ['#e58a4a', '#f7d08a'], night: ['#060914', '#1b2240'], snow: ['#9fc3e0', '#f2f7fb'] }[kind] || ['#333', '#777'];
  let fx = '';
  if (kind === 'strip') fx = `<rect y="140" width="400" height="80" fill="#4f6b3a"/><rect y="150" width="400" height="44" fill="#3a3a3a"/><path d="M0 172h400" stroke="#f2f2f2" stroke-width="3" stroke-dasharray="22 18"/><g fill="#ff7a1a">${[40, 120, 200, 280, 360].map(x => `<path d="M${x} 150l5 -14 5 14z"/>`).join('')}</g><rect x="300" y="96" width="70" height="44" fill="#6b6f75"/><path d="M296 96h78l-8 -16h-62z" fill="#878c93"/>`;
  else if (kind === 'mountain') fx = `<path d="M0 150 L70 60 L120 110 L190 40 L260 120 L330 55 L400 130 V220 H0Z" fill="#6c7a89"/><path d="M190 40 L170 66 L186 60 L200 72 L212 56Z M330 55 L314 76 L330 70 L344 80Z M70 60 L58 76 L72 72 L82 80Z" fill="#fff"/><path d="M0 170 C80 150 140 190 220 165 S340 150 400 168 V220 H0Z" fill="#4a6b3c"/><path d="M-10 205 C90 180 160 214 250 188 S360 176 410 192" stroke="#2f2f2f" stroke-width="14" fill="none"/>`;
  else if (kind === 'circuit') fx = `<rect y="130" width="400" height="90" fill="#4f8a3a"/><path d="M-10 180 C100 150 300 150 410 180" stroke="#363636" stroke-width="34" fill="none"/><path d="M-10 164 C100 134 300 134 410 164" stroke="#e0383e" stroke-width="5" stroke-dasharray="12 12" fill="none"/><rect x="40" y="88" width="320" height="42" fill="#59606a"/><g fill="#c8102e">${Array.from({ length: 16 }, (_, i) => `<rect x="${46 + i * 20}" y="94" width="12" height="8"/>`).join('')}</g><path d="M36 88h328l-14 -14H50z" fill="#8a919a"/>`;
  else if (kind === 'dirt') fx = `<path d="M0 140 C90 110 160 150 240 120 S360 110 400 128 V220 H0Z" fill="#a8743a"/><path d="M0 180 C100 160 200 200 400 170 V220 H0Z" fill="#8c5a28"/><path d="M-10 198 C100 170 220 214 410 182" stroke="#c99a5c" stroke-width="18" fill="none"/><g fill="#f3dcb0" opacity=".5"><circle cx="90" cy="176" r="14"/><circle cx="110" cy="170" r="10"/><circle cx="300" cy="180" r="12"/></g><g fill="#3e5a2a"><circle cx="40" cy="128" r="12"/><circle cx="360" cy="118" r="14"/></g>`;
  else if (kind === 'city' || kind === 'cityrain') { const bl = [[0, 70, 60], [55, 50, 90], [100, 80, 70], [175, 60, 110], [230, 90, 80], [315, 50, 100], [360, 50, 70]];
    fx = `${bl.map(([x, w, h]) => `<rect x="${x}" y="${170 - h}" width="${w}" height="${h}" fill="${kind === 'city' ? '#5a3a30' : '#2b333d'}"/>`).join('')}<g fill="${kind === 'city' ? '#ffd27a' : '#ffe9a8'}" opacity=".85">${Array.from({ length: 40 }, (_, i) => `<rect x="${8 + (i * 37) % 390}" y="${70 + (i * 23) % 90}" width="6" height="8"/>`).join('')}</g><rect y="170" width="400" height="50" fill="#2a2a2a"/><path d="M0 195h400" stroke="#f2b632" stroke-width="3" stroke-dasharray="20 16"/>${kind === 'cityrain' ? `<g stroke="#bcd6f2" stroke-width="1.4" opacity=".6">${Array.from({ length: 60 }, (_, i) => `<path d="M${(i * 53) % 400} ${(i * 31) % 200}l-6 14"/>`).join('')}</g><rect y="170" width="400" height="50" fill="#9fb9d6" opacity=".12"/>` : ''}`; }
  else if (kind === 'night') fx = `<g fill="#fff">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 71) % 400}" cy="${(i * 37) % 120}" r="${i % 3 ? 0.8 : 1.4}"/>`).join('')}</g><circle cx="330" cy="46" r="18" fill="#f4f1d8"/><path d="M0 160 C100 140 200 170 400 150 V220 H0Z" fill="#0d1220"/><path d="M-10 196 C120 168 260 210 410 180" stroke="#1f1f24" stroke-width="20" fill="none"/><path d="M-10 196 C120 168 260 210 410 180" stroke="#ffe08a" stroke-width="2" stroke-dasharray="14 14" fill="none"/><g fill="#ffe08a" opacity=".8">${[60, 160, 260, 360].map(x => `<rect x="${x}" y="120" width="3" height="50" fill="#444"/><circle cx="${x + 1}" cy="118" r="5"/>`).join('')}</g>`;
  else if (kind === 'snow') fx = `<path d="M0 140 L80 70 L140 120 L220 50 L300 115 L400 60 V220 H0Z" fill="#e8f1f8"/><path d="M0 175 C100 150 220 195 400 160 V220 H0Z" fill="#fff"/><g fill="#2f5a3c">${[30, 70, 330, 370].map(x => `<path d="M${x} 170 l12 -34 l12 34z"/>`).join('')}</g><path d="M-10 205 C100 182 240 214 410 190" stroke="#9fb3c4" stroke-width="14" fill="none"/><g fill="#fff">${Array.from({ length: 50 }, (_, i) => `<circle cx="${(i * 43) % 400}" cy="${(i * 29) % 200}" r="1.6"/>`).join('')}</g>`;
  return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="400" height="220" fill="url(#${id})"/>${fx}</svg>`;
}
function outline(p, cls = '') { return `<svg class="outl ${cls}" viewBox="0 0 200 80" aria-hidden="true"><path d="${PATHS[p]}" class="tr-bg"/><path d="${PATHS[p]}" class="tr-fg"/></svg>`; }
G.SCENES = { scene, outline, icon, PATHS };
})(typeof window !== 'undefined' ? window : globalThis);
