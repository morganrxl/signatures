// Build script — génère /docs avec assets optimisés et 11 signatures HTML inline.
// Usage : node build.js

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const BASE_URL = 'https://morganrxl.github.io/signatures';
const SRC_DIR = process.env.SIGNATURES_SRC_DIR || path.join(require('os').homedir(), 'Desktop', 'sign');
const DOCS_DIR = path.join(__dirname, 'docs');
const ASSETS_DIR = path.join(DOCS_DIR, 'assets');
const SIG_DIR = path.join(DOCS_DIR, 'signatures');

// ----- BRANDS -----
const BRANDS = {
  TDN: {
    id: 'TDN', name: 'Tomber des Nues',
    site: 'tomberdesnues.com', siteUrl: 'https://www.tomberdesnues.com',
    linkedin: 'https://www.linkedin.com/company/tomber-des-nues',
    reviewUrl: 'https://g.page/r/CeobGah7TNL3EBM/review',
    reviewMsg: 'Vous aimez travailler avec nous — Partagez votre expérience',
    accent: '#C06D80', accentPale: '#F6C9D0',
    logoFile: 'logo-tdn.svg', logoWidth: 160, labels: true,
    theme: 'light',
    logoTargetH: 83 // target W=210
  },
  KP: {
    id: 'KP', name: 'Karré Production',
    site: 'karreprod.com', siteUrl: 'https://www.karreprod.com',
    linkedin: 'https://www.linkedin.com/company/karreprod',
    reviewUrl: 'https://g.page/r/CVx3cb3BazfdEBM/review',
    reviewMsg: 'Vous aimez travailler avec nous — Partagez votre expérience',
    accent: '#EC6908', accentPale: '#FBD8B8',
    logoFile: 'logo_kp_fixed.svg', logoWidth: 135, labels: true,
    logoTargetH: 124, // baseline
    theme: 'light' // fond transparent + texte foncé (test avant généralisation)
  },
  PS: {
    id: 'PS', name: 'Piano Service',
    site: 'pianoservice.fr', siteUrl: 'https://www.pianoservice.fr',
    linkedin: 'https://www.linkedin.com/company/piano-service',
    reviewUrl: 'https://g.page/r/CbqoLnVueb81EBM/review',
    reviewMsg: 'Vous aimez travailler avec nous — Partagez votre expérience',
    accent: '#E20E18', accentPale: '#F8C7CA',
    logoFile: 'LOGO-COMPLET-PS_fixed.svg', logoWidth: 210, labels: false,
    theme: 'light',
    logoTargetH: 109 // target W=145
  }
};

// ----- MAPPING photo source -----
const PHOTO_MAP = {
  yann: '110', jacques: '64', clement: '70', florian: '90',
  anne: '49', veronique: '41', vincent: '35',
  sonia: '19', eulalie: '28', sidonie: '57',
  alexandre: '74'
};

// ----- MEMBERS -----
const MEMBERS = [
  { id: 'yann',      brand: 'KP',  nom: 'Yann ROUXEL',      role: 'Directeur Général',                       email: 'yann@karreprod.com',        tel: '+33 6 00 00 00 00', photoId: 'yann' },
  { id: 'jacques',   brand: 'KP',  nom: 'Jacques KLOPOCKI', role: 'Directeur Associé',                       email: 'jacques@karreprod.com',     tel: '+33 6 00 00 00 00', photoId: 'jacques' },
  { id: 'clement',   brand: 'KP',  nom: 'Clément LE FUR',   role: 'Directeur Technique',                     email: 'clement@karreprod.com',     tel: '+33 6 00 00 00 00', photoId: 'clement' },
  { id: 'florian',   brand: 'KP',  nom: 'Florian LE FUR',   role: 'Directeur Technique',                     email: 'florian@karreprod.com',     tel: '+33 6 00 00 00 00', photoId: 'florian' },
  { id: 'anne',      brand: 'KP',  nom: 'Anne JOUANNE',     role: 'Directrice Administrative et Financière', email: 'anne@karreprod.com',        tel: '+33 6 00 00 00 00', photoId: 'anne' },
  { id: 'veronique', brand: 'KP',  nom: 'Véronique DURAND', role: 'Assistante de projet',                    email: 'veronique@karreprod.com',   tel: '+33 6 00 00 00 00', photoId: 'veronique' },
  { id: 'vincent',   brand: 'KP',  nom: 'Vincent RICHARD',  role: 'Directeur de la Photographie',            email: 'vincent@karreprod.com',     tel: '+33 6 00 00 00 00', photoId: 'vincent' },
  { id: 'sonia',     brand: 'TDN', nom: 'Sonia ROUXEL',     role: 'Event Designer',                          email: 'sonia@tomberdesnues.com',   tel: '+33 6 00 00 00 00', photoId: 'sonia' },
  { id: 'eulalie',   brand: 'TDN', nom: 'Eulalie BEYSSEN',  role: 'Event Designer',                          email: 'eulalie@tomberdesnues.com', tel: '+33 6 00 00 00 00', photoId: 'eulalie' },
  { id: 'sidonie',   brand: 'TDN', nom: 'Sidonie BRASSART', role: 'Assistante de projet',                    email: 'sidonie@tomberdesnues.com', tel: '+33 6 00 00 00 00', photoId: 'sidonie' },
  { id: 'alexandre', brand: 'PS',  nom: 'Alexandre BILLON', role: 'Directeur Associé',                       email: 'alexandre@pianoservice.fr', tel: '+33 6 00 00 00 00', photoId: 'alexandre' },
  { id: 'yann-ps',     brand: 'PS',  nom: 'Yann ROUXEL',      role: 'Directeur Général',                       email: 'yann@pianoservice.fr',      tel: '+33 6 00 00 00 00', photoId: 'yann' },
  { id: 'yann-tdn',    brand: 'TDN', nom: 'Yann ROUXEL',      role: 'Directeur Général',                       email: 'yann@tomberdesnues.com',    tel: '+33 6 00 00 00 00', photoId: 'yann' },
  { id: 'justine-tdn', brand: 'TDN', nom: 'Justine',          role: 'Commerciale',                             email: 'justine@tomberdesnues.com', tel: '+33 6 00 00 00 00', photo: false },
  { id: 'justine-kp',  brand: 'KP',  nom: 'Justine',          role: 'Commerciale',                             email: 'justine@karreprod.com',     tel: '+33 6 00 00 00 00', photo: false },
  { id: 'justine-ps',  brand: 'PS',  nom: 'Justine',          role: 'Commerciale',                             email: 'justine@pianoservice.fr',   tel: '+33 6 00 00 00 00', photo: false }
];

// =========================================================================
// ASSETS BUILD
// =========================================================================

function ensureDirs() {
  [DOCS_DIR, ASSETS_DIR, SIG_DIR].forEach(d => fs.mkdirSync(d, { recursive: true }));
}

// Crop par personne : 'top' garde le haut (visages des portraits debout).
// Override possible si une photo a un cadrage particulier.
const CROP_POSITION = {
  yann: 'top', jacques: 'top', clement: 'top', florian: 'top',
  anne: 'top', veronique: 'top', vincent: 'top',
  sonia: 'top', eulalie: 'top', sidonie: 'top',
  alexandre: 'top'
};

// Photo ronde : composite avec un masque SVG <circle> (blend dest-in) pour
// produire un PNG circulaire à coins transparents. Seule approche fiable :
// Outlook desktop (Word engine) ignore border-radius. Confirme par Litmus,
// EmailOnAcid, CodeTwo.
async function buildPhotos() {
  const SIZE = 192;
  const mask = Buffer.from(
    `<svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">`
    + `<circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${SIZE / 2}" fill="#fff"/>`
    + `</svg>`
  );
  for (const [id, num] of Object.entries(PHOTO_MAP)) {
    const src = path.join(SRC_DIR, `2025.12 Noe-l Karre-prod&Co-${num}.jpg`);
    const dst = path.join(ASSETS_DIR, `photo-${id}.png`);
    if (!fs.existsSync(src)) {
      if (fs.existsSync(dst)) { console.log(`  photo-${id}.png SKIP (source absente, dst conservé)`); continue; }
      throw new Error(`Source manquante ET dst absent: ${src}`);
    }
    await sharp(src)
      .rotate()
      .resize(SIZE, SIZE, { fit: 'cover', position: CROP_POSITION[id] || 'top' })
      .grayscale()
      .composite([{ input: mask, blend: 'dest-in' }])
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(dst);
    console.log(`  photo-${id}.png OK`);
  }
  // Cleanup d'anciens fichiers .jpg pour éviter de servir du contenu obsolète.
  for (const id of Object.keys(PHOTO_MAP)) {
    const oldJpg = path.join(ASSETS_DIR, `photo-${id}.jpg`);
    if (fs.existsSync(oldJpg)) fs.unlinkSync(oldJpg);
  }
}

// Convert SVG/img source to PNG @2x at given display OUTER width, return real display dims.
// Cuit un padding blanc OPAQUE autour du logo : pixels blancs réels que les
// modes sombres (Gmail iOS, Outlook iOS partial dark) ne peuvent pas inverser
// — protection ultime du logo en dark mode (verdict A+B).
async function svgToPng(srcFile, dstFile, displayWidth) {
  const PAD = 14; // px de padding @1x sur chaque côté
  const innerWidth = Math.max(1, (displayWidth - PAD * 2) * 2);
  const srcPath = path.join(SRC_DIR, srcFile);

  const dstPath = path.join(ASSETS_DIR, dstFile);
  if (!fs.existsSync(srcPath)) {
    if (fs.existsSync(dstPath)) {
      const m = await sharp(dstPath).metadata();
      console.log(`  ${dstFile} SKIP (source absente, dst conservé)`);
      return { width: Math.round(m.width / 2), height: Math.round(m.height / 2) };
    }
    throw new Error(`Source manquante ET dst absent: ${srcPath}`);
  }

  // Mesure de la hauteur intermédiaire pour verrouiller un PNG pair.
  // Sinon out.height impair → display height = round(h/2) → écart sub-pixel
  // → étirement visible sur logos texte fins (TDN 320x157 → 160x79 étire 0.6%).
  const meta = await sharp(srcPath, { density: 600 })
    .resize({ width: innerWidth })
    .metadata();
  const heightFix = meta.height % 2 === 1 ? 1 : 0;

  const out = await sharp(srcPath, { density: 600 })
    .resize({ width: innerWidth })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .extend({
      top: PAD * 2,
      bottom: PAD * 2 + heightFix,
      left: PAD * 2,
      right: PAD * 2,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .png({ compressionLevel: 9 })
    .toFile(path.join(ASSETS_DIR, dstFile));
  return { width: out.width / 2, height: out.height / 2 };
}

async function buildLogos() {
  const dims = {};
  dims.kp = await svgToPng(BRANDS.KP.logoFile, 'logo-kp.png', BRANDS.KP.logoWidth);
  dims.tdn = await svgToPng(BRANDS.TDN.logoFile, 'logo-tdn.png', BRANDS.TDN.logoWidth);
  dims.ps = await svgToPng(BRANDS.PS.logoFile, 'logo-ps.png', BRANDS.PS.logoWidth);
  console.log('  logos PNG OK', dims);
  return dims;
}

async function buildBadges() {
  const SIZE = 38;
  const dims = {};

  async function badge(srcFile, dstFile, pipeline, fixedW = null) {
    const srcPath = path.join(SRC_DIR, srcFile);
    const dstPath = path.join(ASSETS_DIR, dstFile);
    if (!fs.existsSync(srcPath)) {
      if (fs.existsSync(dstPath)) {
        const m = await sharp(dstPath).metadata();
        console.log(`  ${dstFile} SKIP (source absente, dst conservé)`);
        return { w: fixedW || Math.round(m.width / 2), h: SIZE };
      }
      throw new Error(`Source manquante ET dst absent: ${srcPath}`);
    }
    const out = await pipeline(srcPath, dstPath);
    return { w: fixedW || Math.round(out.width / 2), h: SIZE };
  }

  dims.ecovadis = await badge('cert-ecovadis.svg', 'cert-ecovadis.png',
    (src, dst) => sharp(src, { density: 600 })
      .resize({ height: SIZE * 2, width: SIZE * 2, fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png().toFile(dst),
    SIZE);

  dims.label = await badge('Logo-Label-e1499678404115.jpg', 'label-event.png',
    (src, dst) => sharp(src).resize({ height: SIZE * 2 }).toFormat('png').toFile(dst));

  dims.synpase = await badge('logo-synpase.png', 'logo-synpase.png',
    (src, dst) => sharp(src).resize({ height: SIZE * 2 }).png().toFile(dst));

  console.log('  badges PNG OK', dims);
  return dims;
}

// =========================================================================
// HTML GENERATION
// =========================================================================

// Style image verrouillé : empêche tout client mail (Gmail iOS, Outlook mobile…)
// de redimensionner / déformer l'image. !important bat les CSS injectées par le client.
// -ms-interpolation-mode:bicubic pour un rendu propre au zoom Outlook Desktop.
function lockedImgStyle(w, h, extra = '') {
  return `display:block;border:0;outline:0;text-decoration:none;-ms-interpolation-mode:bicubic;`
       + `width:${w}px !important;height:${h}px !important;`
       + `min-width:${w}px;max-width:${w}px;min-height:${h}px;max-height:${h}px;`
       + extra;
}

function labelsStripHtml(badges, gap = 18) {
  const items = [
    { src: `${BASE_URL}/assets/cert-ecovadis.png`, w: badges.ecovadis.w, h: badges.ecovadis.h, alt: 'EcoVadis' },
    { src: `${BASE_URL}/assets/label-event.png`,    w: badges.label.w,    h: badges.label.h,    alt: 'Le Label' },
    { src: `${BASE_URL}/assets/logo-synpase.png`,   w: badges.synpase.w,  h: badges.synpase.h,  alt: 'Synpase' }
  ];
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;"><tr>${items.map((it, i) => `<td valign="middle" style="padding:0 ${i === items.length - 1 ? 0 : gap}px 0 0;"><img src="${it.src}" width="${it.w}" height="${it.h}" alt="${it.alt}" style="${lockedImgStyle(it.w, it.h)}" /></td>`).join('')}</tr></table>`;
}

function buildEditorial(m, brand, logoDims, badges, logoTargetPx = 96) {
  const { accent, accentPale } = brand;
  const photoUrl = `${BASE_URL}/assets/photo-${m.photoId}.png`;
  const logoUrl = `${BASE_URL}/assets/logo-${brand.id.toLowerCase()}.png`;
  // framed : cadre arrondi couleur brand autour du bloc, sans lignes internes
  // (séparateur vertical + bordures strip labels supprimés). Underlines des
  // <a> conservés (email + review) car portés par les liens eux-mêmes.
  // Default : true (toutes les signatures utilisent le cadre). Opt-out avec framed:false.
  const framed = m.framed !== false;
  // Cap logo en mode framed sur logoTargetPx (HAUTEUR fixe) pour harmoniser
  // la hauteur des logos entre les 3 marques. La largeur suit l'aspect ratio.
  // Attention : TDN (aspect 2.58) devient très wide (~310px à H=120), peut
  // écraser la text cell si SIG_WIDTH pas assez large.
  // Le PNG est rendu à 2x donc reste net après downscale HTML.
  let logoH = logoDims.height;
  let logoW = logoDims.width;
  if (framed) {
    logoW = Math.round(logoTargetPx * logoDims.width / logoDims.height);
    logoH = logoTargetPx;
  }
  const firstName = m.nom.split(' ')[0];
  const lastName = m.nom.split(' ').slice(1).join(' ');
  const titleFamily = "'Avenir Next','Avenir',Helvetica,Arial,sans-serif";

  // Largeur fixe du bloc signature : empêche les clients mail mobile de
  // l'écraser sur la quote (overlap reply) et garantit que les images
  // gardent leur taille (pas de redistribution proportionnelle des cellules).
  // 556 = 600 (largeur standard d'un corps de mail) - 2x2px bordure - 2x20px padding.
  const SIG_WIDTH = 556;
  const hasPhoto = m.photo !== false;
  const NCOLS = 2 + (hasPhoto ? 1 : 0) + (framed ? 0 : 1); // photo? | texte | (sep si !framed) | logo
  const OUTER_WIDTH = SIG_WIDTH;
  const hasLastName = lastName.length > 0;

  // Fond blanc CUIT sur chaque cellule : bgcolor + background-color inline.
  // Gmail Android + Outlook Windows dark mode ne peuvent plus inverser le fond
  // -> les couleurs texte (#1a1a1a) restent lisibles sur blanc partout.
  // Fond noir (faux noir #0a0a0a plutôt que #000, que certains clients
  // traitent comme valeur par défaut). Textes en clair, logos en version blanche.
  // Fond noir posé aussi en image : les modes sombres (Outlook Mac, Apple Mail)
  // recolorent les couleurs de fond mais pas les images. bgcolor en secours
  // si les images sont bloquées.
  // Thème par marque : 'light' = fond blanc + texte foncé, sinon fond noir + texte clair.
  // Fond posé aussi en image : les modes sombres (Outlook Mac, Apple Mail) recolorent
  // les couleurs de fond mais pas les images. bgcolor en secours si images bloquées.
  const light = brand.theme === 'light';
  const BG_HEX = light ? '#ffffff' : '#0a0a0a';
  const BG_IMG = `${BASE_URL}/assets/${light ? 'bg-white' : 'bg-black'}.png`;
  const BG_CELL = `bgcolor="${BG_HEX}" background="${BG_IMG}"`;
  const BG_STYLE = `background-color:${BG_HEX};background-image:url('${BG_IMG}');background-repeat:repeat;`;
  const TXT = light ? '#1a1a1a' : '#f2f2f2';
  const TXT_NAME = light ? '#0a0a0a' : '#ffffff';
  const TXT_ROLE = light ? '#4d4d4c' : '#b3b3b3';

  // Photo : PNG circulaire pre-rendu (coins transparents) — pas besoin de
  // border-radius. Outlook desktop ignore border-radius mais affichera le
  // rond car le PNG EST rond. Skippé si m.photo === false (ex: Justine).
  const photoBlock = hasPhoto
    ? `<td valign="top" ${BG_CELL} style="padding:0 18px 0 0;width:96px;min-width:96px;${BG_STYLE}mso-line-height-rule:exactly;"><img src="${photoUrl}" width="96" height="96" alt="${m.nom}" style="${lockedImgStyle(96, 96, 'border-radius:96px;')}" /></td>`
    : '';

  // Nom : si prénom seul (Justine), pas de <span> vide qui laisserait un espace.
  const nameHtml = hasLastName
    ? `${firstName} <span style="font-weight:300;color:${TXT};">${lastName}</span>`
    : firstName;

  // Séparateur vertical : cellule 1px bgcolor accent. Bat border-right qui
  // se comporte de façon erratique dans Outlook Desktop (moteur Word) :
  // hauteur incohérente, gap 1px, disparition selon zoom.
  // En mode framed, on retire ce séparateur : le cadre extérieur porte la couleur brand.
  const separatorCell = framed
    ? ''
    : `<td width="1" bgcolor="${accent}" style="width:1px;min-width:1px;max-width:1px;background-color:${accent};line-height:1px;font-size:0;">&nbsp;</td>`;

  // En mode framed, on retire les bordures haut/bas de la strip labels.
  const labelsRow = brand.labels
    ? `<tr><td colspan="${NCOLS}" ${BG_CELL} style="padding:14px 0;${framed ? '' : `border-top:1px solid ${accentPale};border-bottom:1px solid ${accentPale};`}${BG_STYLE}">${labelsStripHtml(badges)}</td></tr>`
    : `<tr><td colspan="${NCOLS}" ${BG_CELL} style="padding:0;${framed ? '' : `border-top:1px solid ${accentPale};`}${BG_STYLE}">&nbsp;</td></tr>`;

  const inner = `<table cellpadding="0" cellspacing="0" border="0" role="presentation" width="${SIG_WIDTH}" ${BG_CELL} style="border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;font-family:Helvetica,Arial,sans-serif;color:${TXT};font-size:14px;line-height:1.45;width:${SIG_WIDTH}px;min-width:${SIG_WIDTH}px;table-layout:fixed;${BG_STYLE}color-scheme:light only;supported-color-schemes:light only;">
  <tr>
    ${photoBlock}
    <td valign="top" ${BG_CELL} style="padding:0;${BG_STYLE}">
      <div style="font-family:${titleFamily};font-size:24px;line-height:1.1;color:${TXT_NAME};font-weight:400;letter-spacing:0.01em;white-space:nowrap;">${nameHtml}</div>
      <div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;color:${TXT_ROLE};margin-top:10px;letter-spacing:0.12em;text-transform:uppercase;white-space:nowrap;">${m.role}</div>
      <div style="height:18px;line-height:18px;font-size:0;">&nbsp;</div>
      <div style="font-size:13px;line-height:1.7;color:${TXT};white-space:nowrap;">
        <a href="mailto:${m.email}" style="color:${TXT};text-decoration:none;border-bottom:1px solid ${accentPale};">${m.email}</a><br/>
        <a href="tel:${m.tel.replace(/\s/g,'')}" style="color:${TXT};text-decoration:none;">${m.tel}</a><br/>
        <a href="${brand.siteUrl}" style="color:${TXT};text-decoration:none;font-weight:600;">${brand.site}</a> · <a href="${brand.linkedin}" style="color:${TXT};text-decoration:none;font-weight:600;">LinkedIn</a>
      </div>
    </td>
    ${separatorCell}
    <td valign="${framed ? 'top' : 'middle'}" align="center" ${BG_CELL} style="padding:0 0 0 18px;width:${logoW}px;min-width:${logoW}px;text-align:center;${BG_STYLE}mso-line-height-rule:exactly;">
      <img src="${logoUrl}" width="${logoW}" height="${logoH}" alt="${brand.name}" style="${lockedImgStyle(logoW, logoH, 'margin:0 auto;')}" />
    </td>
  </tr>
  <tr><td colspan="${NCOLS}" ${BG_CELL} style="height:18px;line-height:18px;font-size:0;${BG_STYLE}">&nbsp;</td></tr>
  ${labelsRow}
  <tr>
    <td colspan="${NCOLS}" ${BG_CELL} style="padding:14px 0 0;${BG_STYLE}">
      <span style="font-family:${titleFamily};font-weight:300;font-size:10px;color:${TXT};letter-spacing:0.01em;">«&nbsp;${brand.reviewMsg}&nbsp;»</span>
      <a href="${brand.reviewUrl}" style="font-family:Helvetica,Arial,sans-serif;font-size:11px;color:${TXT};text-decoration:none;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;border-bottom:2px solid ${accentPale};padding-bottom:2px;margin-left:8px;">→ Laissez votre avis</a>
    </td>
  </tr>
</table>`;

  // Wrapper extérieur.
  // Mode framed : cadre 2px couleur brand + border-radius:14px + padding interne
  //   (border-collapse:separate + border-spacing:0 requis pour que border-radius
  //   fonctionne sur <table>). Outlook Desktop ignore border-radius : coins carrés
  //   mais couleur/épaisseur préservés — acceptable.
  // Mode par défaut : ligne #ece6e0 en top pour séparer du corps du mail (comportement historique).
  if (framed) {
    // Table sans largeur fixe : elle prend la taille réelle du contenu, donc la
    // bordure l'entoure toujours (une largeur fixe se faisait recouvrir à droite
    // quand Apple Mail rendait le contenu plus large que prévu).
    // Bordure + arrondi sur la cellule (border-radius sur td : Apple Mail, Gmail ok ;
    // Outlook Desktop affiche des coins carrés).
    return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:separate;border-spacing:0;mso-table-lspace:0pt;mso-table-rspace:0pt;margin-top:24px;color-scheme:light only;supported-color-schemes:light only;">
  <tr><td ${BG_CELL} style="padding:24px 20px;${BG_STYLE}border:2px solid ${accent};border-radius:14px;">${inner}</td></tr>
</table>`;
  }

  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" width="${OUTER_WIDTH}" ${BG_CELL} style="border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;width:${OUTER_WIDTH}px;min-width:${OUTER_WIDTH}px;margin-top:24px;${BG_STYLE}color-scheme:light only;supported-color-schemes:light only;">
  <tr><td ${BG_CELL} style="padding:20px 0 0;border-top:1px solid #ece6e0;${BG_STYLE}">${inner}</td></tr>
</table>`;
}

function wrapStandalone(variants, title) {
  // variants = [{ label, sig }, ...]. Si un seul variant, aperçu 2 fonds simple.
  // Si plusieurs (mode framed avec V1/V2), on affiche chaque variant sur les
  // 2 fonds avec un label pour comparer.
  //
  // Le bloc copiable est délimité par <!-- SIG:START --> / <!-- SIG:END -->
  // autour de la PREMIÈRE variante uniquement, pour que le JS de copie de
  // l'index n'extraie qu'une seule signature.
  const labelStyle = "font-family:'Avenir Next','Avenir',Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;margin:0 0 12px;font-weight:600;";
  const variantLabelStyle = "font-family:'Avenir Next','Avenir',Helvetica,Arial,sans-serif;font-size:14px;letter-spacing:0.02em;margin:24px 0 12px;font-weight:600;";

  const buildSection = (isLight, isFirst) => {
    const bg = isLight ? '#ffffff' : '#0a0a0a';
    const textColor = isLight ? '#666' : '#bbb';
    const subLabelColor = isLight ? '#1a1a1a' : '#fff';
    const bgLabel = isLight ? 'fond clair' : 'fond sombre';
    const variantsHtml = variants.map((v, i) => {
      const marker = isFirst && i === 0;
      return `${v.label ? `<p style="${variantLabelStyle}color:${subLabelColor};">${v.label}</p>` : ''}
${marker ? '<!-- SIG:START -->' : ''}
${v.sig}
${marker ? '<!-- SIG:END -->' : ''}`;
    }).join('\n');
    return `<section style="padding:32px 24px;background:${bg};">
  <div style="max-width:840px;margin:0 auto;">
    <p style="${labelStyle}color:${textColor};">Aperçu — ${bgLabel}</p>
${variantsHtml}
  </div>
</section>`;
  };

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${title}</title>
<style>
  :root { color-scheme: light only; supported-color-schemes: light only; }
  body { color-scheme: light only; }
</style>
</head>
<body style="margin:0;padding:0;background:#fbf9f7;font-family:Helvetica,Arial,sans-serif;color-scheme:light only;">
${buildSection(true, true)}
${buildSection(false, false)}
</body></html>`;
}

// =========================================================================
// INDEX HTML — page de copie
// =========================================================================

function buildIndex() {
  const groups = ['KP', 'TDN', 'PS'].map(bid => {
    const b = BRANDS[bid];
    const items = MEMBERS.filter(m => m.brand === bid).map(m => {
      const avatar = m.photo === false
        ? `<div style="width:48px;height:48px;border-radius:48px;background:${b.accent};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:18px;flex-shrink:0;">${m.nom[0]}</div>`
        : `<img src="assets/photo-${m.photoId}.png" width="48" height="48" style="border-radius:48px;display:block;" alt="">`;
      return `
      <li style="display:flex;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid #ece6e0;">
        ${avatar}
        <div style="flex:1;">
          <div style="font-weight:600;font-size:15px;color:#1a1a1a;">${m.nom}</div>
          <div style="font-size:12px;color:#666;letter-spacing:0.06em;text-transform:uppercase;margin-top:2px;">${m.role}</div>
          <div style="font-size:12px;color:#999;margin-top:2px;">${m.email}</div>
        </div>
        <button data-id="${m.id}" data-name="${m.nom}" style="background:${b.accent};color:#fff;border:0;padding:10px 18px;border-radius:6px;font-weight:600;cursor:pointer;font-size:13px;letter-spacing:0.02em;">Copier la signature</button>
        <a href="signatures/${m.id}.html" target="_blank" style="font-size:12px;color:#999;text-decoration:none;border-bottom:1px dotted #ccc;">aperçu</a>
      </li>`;
    }).join('');
    return `
      <section style="margin:40px 0;">
        <h2 style="font-family:'Avenir Next','Avenir',Helvetica,sans-serif;font-size:13px;letter-spacing:0.2em;text-transform:uppercase;color:${b.accent};margin:0 0 8px;">${b.name}</h2>
        <ul style="list-style:none;padding:0;margin:0;">${items}</ul>
      </section>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Signatures email — Karré Prod / Tomber des Nues / Piano Service</title>
<style>
  body{margin:0;padding:40px 24px;background:#fbf9f7;font-family:Helvetica,Arial,sans-serif;color:#1a1a1a;}
  .wrap{max-width:780px;margin:0 auto;background:#fff;padding:36px 40px;border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,0.04);}
  h1{font-family:'Avenir Next','Avenir',Helvetica,sans-serif;font-size:28px;margin:0 0 6px;letter-spacing:-0.01em;}
  .sub{color:#666;font-size:14px;margin-bottom:24px;line-height:1.55;}
  .toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1a1a1a;color:#fff;padding:12px 20px;border-radius:8px;font-size:13px;opacity:0;transition:opacity .25s;pointer-events:none;}
  .toast.show{opacity:1;}
  ol.howto{font-size:13px;color:#444;line-height:1.7;background:#fbf6f0;padding:14px 20px 14px 36px;border-radius:8px;border-left:3px solid #EC6908;}
</style>
</head>
<body>
<div class="wrap">
  <h1>Signatures email</h1>
  <p class="sub">Choisis ta signature, clique <strong>Copier</strong>, puis colle dans Gmail / Outlook / Apple Mail.</p>
  <ol class="howto">
    <li>Clique <strong>Copier la signature</strong>.</li>
    <li>Ouvre les paramètres de signature de ton client mail.</li>
    <li>Colle (Cmd/Ctrl + V). Les images s'affichent automatiquement.</li>
  </ol>
  ${groups}
</div>
<div class="toast" id="toast">Signature copiée. Colle dans ton mail.</div>
<script>
const toast = document.getElementById('toast');
function showToast(msg){ toast.textContent = msg; toast.classList.add('show'); setTimeout(()=>toast.classList.remove('show'), 2400); }
document.querySelectorAll('button[data-id]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const id = btn.dataset.id;
    try {
      const res = await fetch('signatures/' + id + '.html');
      const fullHtml = await res.text();
      const m = fullHtml.match(/<!-- SIG:START -->([\\s\\S]*?)<!-- SIG:END -->/);
      const html = (m ? m[1] : fullHtml).trim();
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim();
      const blobHtml = new Blob([html], { type: 'text/html' });
      const blobText = new Blob([text], { type: 'text/plain' });
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText })]);
      } catch (err) {
        const div = document.createElement('div');
        div.contentEditable = true;
        div.style.cssText = 'position:fixed;left:-9999px;';
        div.innerHTML = html;
        document.body.appendChild(div);
        const range = document.createRange(); range.selectNodeContents(div);
        const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
        document.execCommand('copy');
        document.body.removeChild(div);
      }
      showToast('Signature de ' + btn.dataset.name + ' copiée.');
    } catch (e) {
      showToast('Erreur : ' + e.message);
    }
  });
});
</script>
</body>
</html>`;
}

// =========================================================================
// PATCH & READ existing PNGs (mode HTML_ONLY)
// =========================================================================

// Ajoute 1 px transparent/blanc (right / bottom) aux PNG dont largeur ou
// hauteur est impaire. Garantit un display size entier (PNG/2) donc plus de
// width="115.5" en HTML (invalide, arrondi par le client mail → étirement).
// Utile quand SRC_DIR est indisponible : on répare les PNG en place.
async function patchAssetsParity() {
  // Logos : padding blanc opaque (fond blanc déjà cuit dans le PNG).
  // Badges : padding transparent (badge ecovadis + logo-synpase = fond alpha).
  const targets = [
    { file: 'logo-tdn.png',      bg: { r: 255, g: 255, b: 255, alpha: 1 } },
    { file: 'logo-kp.png',       bg: { r: 255, g: 255, b: 255, alpha: 1 } },
    { file: 'logo-ps.png',       bg: { r: 255, g: 255, b: 255, alpha: 1 } },
    { file: 'cert-ecovadis.png', bg: { r: 255, g: 255, b: 255, alpha: 0 } },
    { file: 'label-event.png',   bg: { r: 255, g: 255, b: 255, alpha: 1 } },
    { file: 'logo-synpase.png',  bg: { r: 255, g: 255, b: 255, alpha: 0 } }
  ];
  for (const { file, bg } of targets) {
    const p = path.join(ASSETS_DIR, file);
    if (!fs.existsSync(p)) continue;
    const meta = await sharp(p).metadata();
    const wFix = meta.width  % 2 === 1 ? 1 : 0;
    const hFix = meta.height % 2 === 1 ? 1 : 0;
    if (!wFix && !hFix) {
      console.log(`  ${file}: ${meta.width}x${meta.height} déjà pair`);
      continue;
    }
    const buf = await sharp(p)
      .extend({ right: wFix, bottom: hFix, background: bg })
      .png({ compressionLevel: 9 })
      .toBuffer();
    fs.writeFileSync(p, buf);
    console.log(`  ${file}: ${meta.width}x${meta.height} -> ${meta.width + wFix}x${meta.height + hFix}`);
  }
}

async function readAssetDims() {
  const read = async (n) => {
    const m = await sharp(path.join(ASSETS_DIR, n)).metadata();
    return { width: m.width / 2, height: m.height / 2 };
  };
  const logoDims = {
    kp: await read('logo-kp.png'),
    tdn: await read('logo-tdn.png'),
    ps: await read('logo-ps.png')
  };
  const eco = await read('cert-ecovadis.png');
  const lab = await read('label-event.png');
  const syn = await read('logo-synpase.png');
  const badges = {
    ecovadis: { w: eco.width, h: eco.height },
    label:    { w: lab.width, h: lab.height },
    synpase:  { w: syn.width, h: syn.height }
  };
  return { logoDims, badges };
}

// =========================================================================
// MAIN
// =========================================================================

(async () => {
  const HTML_ONLY = process.env.HTML_ONLY === '1';
  const FIX_PARITY = process.env.FIX_PARITY === '1';

  console.log('1. Préparation des dossiers');
  ensureDirs();

  let logoDims, badges;

  if (HTML_ONLY) {
    if (FIX_PARITY) {
      console.log('1b. Patch parité assets (add 1px right/bottom si dim impaire)');
      await patchAssetsParity();
    }
    console.log('2-4. HTML_ONLY=1 -> lecture des dimensions depuis PNG existants');
    const dims = await readAssetDims();
    logoDims = dims.logoDims;
    badges = dims.badges;
    console.log('  logoDims:', logoDims);
    console.log('  badges:', badges);
  } else {
    console.log('2. Photos (10) — crop carré 192x192 + grayscale');
    await buildPhotos();

    console.log('3. Logos marques');
    logoDims = await buildLogos();

    console.log('4. Badges (EcoVadis + Label + Synpase)');
    badges = await buildBadges();
  }

  console.log('5. Génération des 11 signatures HTML');
  const dimsByBrand = { KP: logoDims.kp, TDN: logoDims.tdn, PS: logoDims.ps };
  for (const m of MEMBERS) {
    const brand = BRANDS[m.brand];
    let variants;
    if (m.framed !== false) {
      // Mode framed (default) : hauteur logo définie par brand.logoTargetH.
      variants = [
        { label: null, sig: buildEditorial(m, brand, dimsByBrand[m.brand], badges, brand.logoTargetH) },
      ];
    } else {
      variants = [{ label: null, sig: buildEditorial(m, brand, dimsByBrand[m.brand], badges) }];
    }
    const standalone = wrapStandalone(variants, `${m.nom} — ${brand.name}`);
    fs.writeFileSync(path.join(SIG_DIR, `${m.id}.html`), standalone);
    console.log(`  signatures/${m.id}.html`);
  }

  // L'index (annuaire de toute l'équipe) reste en local, hors de docs/ publié sur GitHub Pages.
  console.log('6. local/index.html + robots.txt + .nojekyll');
  const LOCAL_DIR = path.join(__dirname, 'local');
  fs.mkdirSync(LOCAL_DIR, { recursive: true });
  fs.writeFileSync(path.join(LOCAL_DIR, 'index.html'), buildIndex());
  fs.writeFileSync(path.join(DOCS_DIR, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  fs.writeFileSync(path.join(DOCS_DIR, '.nojekyll'), '');

  console.log('Build terminé.');
})().catch(err => { console.error(err); process.exit(1); });
