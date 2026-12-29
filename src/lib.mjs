// Outils communs du générateur : échappement HTML, icônes, chemins relatifs.
// Aucune dépendance externe.
import { posix } from 'node:path';

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Remplace {cle} dans un texte par les valeurs fournies. */
export const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

/** Chemin relatif entre deux dossiers du site (ex. /fr/services/ -> /fr/ donne ../). */
export function relDir(from, to) {
  const f = from.replace(/\/$/, '') || '/';
  const t = to.replace(/\/$/, '') || '/';
  const r = posix.relative(f, t);
  return r ? r + '/' : './';
}
/** Chemin relatif vers un fichier (ex. /assets/css/main.css). */
export function relFile(fromDir, file) {
  return posix.relative(fromDir.replace(/\/$/, '') || '/', file);
}

// Icônes dessinées pour ce projet (trait 1,6 px, 24x24). Aucune licence externe.
const P = {
  visit: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 14.5l2 2 4-4"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/><path d="M9 14.5l2 2 4-4"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  bath: '<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M6 12V6a2 2 0 0 1 4 0"/><path d="M7 19l-1 2M17 19l1 2"/>',
  kitchen: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16"/><path d="M8 5.5h.01M12 5.5h.01"/><rect x="7" y="12" width="10" height="6" rx="1"/>',
  paint: '<rect x="4" y="3" width="13" height="5" rx="1.5"/><path d="M17 5.5h2.5V11H11v3"/><rect x="9.5" y="14" width="3" height="7" rx="1"/>',
  house: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>',
  logo: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 16V8l4 5 4-5v8"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2.2-.6-1.4.3-2.8 1.9-2.8H18a3 3 0 0 0 3-3C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M3 17l5-4 4 3 3-2 6 4"/>',
  tools: '<path d="M15 4a5 5 0 0 0-4.6 6.9L3.5 17.8a2 2 0 0 0 2.8 2.8l6.9-6.9A5 5 0 0 0 20 9l-3 3-3-1-1-3z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  form: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M17 7h.01"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  sliderHandle: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
};
export function icon(name, cls = '') {
  const body = P[name];
  if (!body) throw new Error('Icône inconnue : ' + name);
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
export const starIcon = '<svg class="ic ic--star" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 3.5l2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.3 9.9l6-.9z"/></svg>';

/** Vérifie que deux fichiers de contenu ont exactement la même structure. */
export function sameShape(a, b, path = '') {
  const errs = [];
  if (Array.isArray(a) !== Array.isArray(b)) return [`${path}: tableau/objet différent`];
  if (Array.isArray(a)) {
    if (a.length !== b.length) errs.push(`${path}: ${a.length} éléments contre ${b.length}`);
    for (let i = 0; i < Math.min(a.length, b.length); i++) errs.push(...sameShape(a[i], b[i], `${path}[${i}]`));
  } else if (a && typeof a === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b || {})])) {
      if (!(k in a)) errs.push(`${path}.${k}: absent de la 1re langue`);
      else if (!(k in b)) errs.push(`${path}.${k}: absent de la 2e langue`);
      else errs.push(...sameShape(a[k], b[k], `${path}.${k}`));
    }
  } else if (typeof a !== typeof b) errs.push(`${path}: type différent`);
  return errs;
}
