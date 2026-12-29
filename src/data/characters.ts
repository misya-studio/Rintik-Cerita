/**
 * Permanent Family Character Asset Registry for Rintik Cerita.
 * All 4 character reference sheets are saved both in `/src/assets/images/`
 * and synced into `localStorage` memory so future Seri Emosi stories can
 * always reuse their exact faces, hair, modest clothing, and expressions.
 */

export interface CharacterAsset {
  id: string;
  name: string;
  ageLabel: string;
  role: string;
  series: 'Seri Emosi';
  referenceImage: string;
  referenceAlt: string;
  accentColor: string;
  visualTraits: {
    skin: string;
    hairOrHijab: string;
    eyes: string;
    outfit: string;
    expressions: string[];
  };
  /** Consistent prompt snippet reused verbatim across future illustrations */
  promptSpec: string;
}

const CHARACTER_MEMORY_KEY = 'kisah_ceria_character_assets_v1';
const CHARACTER_NOTES_KEY = 'kisah_ceria_character_notes_v1';

export const ZAIN_CHARACTER_ASSET: CharacterAsset = {
  id: 'zain-4yo',
  name: 'Zen',
  ageLabel: '5 tahun',
  role: 'Kakak laki-laki · Tokoh utama Seri Emosi',
  series: 'Seri Emosi',
  referenceImage: './src/assets/images/char_zain_photo_asset_1798213169305.jpg',
  referenceAlt:
    'Lembar aset karakter Zen berdasarkan foto asli, anak laki-laki Indonesia usia 5 tahun berambut hitam lurus pendek berponi, kaos biru dongker bermotif mobil kecil, celana pendek abu-abu bergaris kuning, dengan ekspresi tersenyum, tertawa, marah bersedekap, dan sedih',
  accentColor: '#E45B47',
  visualTraits: {
    skin: 'Sawo matang terang / kuning langsat hangat',
    hairOrHijab: 'Hitam lurus tebal pendek, sedikit tegak di atas dengan poni rata di atas alis',
    eyes: 'Mata bulat cokelat gelap jernih dan berbinar',
    outfit: 'Kaos navy berlambang mobil kecil (tanpa teks) dan celana pendek abu-abu bergaris kuning, tanpa alas kaki di dalam rumah',
    expressions: ['Tersenyum ramah', 'Tertawa ceria', 'Marah bersedekap', 'Sedih berkaca-kaca'],
  },
  promptSpec:
    "the exact same adorable 5-year-old Indonesian boy Zen from the reference image: warm light-tan skin, rosy cheeks, big clear dark-brown eyes, natural straight eyebrows, small rounded nose, thick straight jet-black hair cut short with a slightly spiky top and neat short fringe above the eyebrows, wearing a navy-blue short-sleeve t-shirt with a small cute blue-and-orange toy car patch and NO text, light-gray cotton shorts with a thin yellow side trim stripe, barefoot indoors, warm gouache and soft watercolor children's picture book style",
};

export const MARYAM_CHARACTER_ASSET: CharacterAsset = {
  id: 'maryam-3yo',
  name: 'Maryam',
  ageLabel: '3 tahun',
  role: 'Adik perempuan · Seri Emosi',
  series: 'Seri Emosi',
  referenceImage: './src/assets/images/char_maryam_photo_asset_1798213167751.jpg',
  referenceAlt:
    'Lembar aset karakter Maryam berdasarkan foto asli, anak perempuan Indonesia usia 3 tahun berpipi tembam dengan rambut hitam lurus sebahu berponi samping, bando biru muda bermahkota polos, sweater rajut garis biru-putih, rok dan legging krem',
  accentColor: '#0F766E',
  visualTraits: {
    skin: 'Putih langsat hangat dengan pipi bulat tembam merona',
    hairOrHijab: 'Hitam lurus halus sepunggung dengan poni samping lembut dan bando mahkota biru muda polos',
    eyes: 'Mata bulat gelap ekspresif dan ramah',
    outfit: 'Sweater rajut garis biru periwinkle-putih, rok dan legging krem lembut, tanpa alas kaki di dalam rumah',
    expressions: ['Tersenyum manis', 'Tertawa ceria', 'Marah cemberut', 'Sedih berkaca-kaca'],
  },
  promptSpec:
    "the exact same adorable 3-year-old Indonesian girl Maryam from the reference image: bright fair-warm skin, round chubby rosy cheeks, big expressive dark-brown eyes, fine gentle eyebrows, small rounded nose, silky straight jet-black shoulder-length hair with soft side-swept bangs, simple sky-blue scalloped fabric headband with NO characters or logos, wearing a periwinkle blue-and-white horizontal striped long-sleeve knit sweater, soft cream cotton skirt and cream leggings, barefoot indoors, warm gouache and soft watercolor children's picture book style",
};

export const AYAH_CHARACTER_ASSET: CharacterAsset = {
  id: 'ayah',
  name: 'Ayah',
  ageLabel: 'Dewasa (32 tahun)',
  role: 'Sosok ayah penyayang & pendengar sabar',
  series: 'Seri Emosi',
  referenceImage: './src/assets/images/char_ayah_photo_asset_1798213458723.jpg',
  referenceAlt:
    'Lembar aset karakter Ayah berdasarkan foto asli (wajah lebih tirus), ayah Indonesia berambut hitam pendek rapi dengan jenggot dagu tipis, berkemeja biru keabuan lengan tergulung dan celana krem dengan ekspresi tersenyum, tertawa, mendengar tenang, dan lembut',
  accentColor: '#2563EB',
  visualTraits: {
    skin: 'Sawo matang hangat alami dengan wajah oval lebih tirus',
    hairOrHijab: 'Rambut hitam pendek rapi sedikit berponi samping dan jenggot dagu tipis rapi',
    eyes: 'Mata cokelat gelap ramah dan menenangkan',
    outfit: 'Kemeja linen biru abu lengan tergulung dan celana panjang krem hangat, tanpa alas kaki di dalam rumah',
    expressions: ['Menyambut hangat', 'Tertawa ceria', 'Mendengar sabar', 'Tersenyum lembut'],
  },
  promptSpec:
    "the exact same kind gentle Indonesian father Ayah from the reference image: slimmer lean oval face with leaner cheeks and neat jawline, warm natural light-tan skin, friendly dark-brown almond eyes, natural thick dark eyebrows, rounded nose, subtle smile lines, short neat jet-black hair with soft slight side sweep across the forehead, neat small light chin goatee tuft, wearing a soft slate-blue rolled-sleeve collared linen shirt and warm beige-khaki casual trousers, barefoot indoors, warm gouache and soft watercolor children's picture book style",
};

export const IBU_CHARACTER_ASSET: CharacterAsset = {
  id: 'ibu',
  name: 'Umma',
  ageLabel: 'Dewasa (30 tahun)',
  role: 'Sosok Umma hangat berkerudung & menenangkan',
  series: 'Seri Emosi',
  referenceImage: './src/assets/images/char_ibu_ref_fair_1798556469012.jpg',
  referenceAlt:
    'Lembar aset karakter Umma berkulit putih cerah gading, ibu Indonesia lembut berkerudung hijau sage toska dengan tunik merah muda pudar dan rok krem panjang',
  accentColor: '#B45309',
  visualTraits: {
    skin: 'Putih cerah gading halus (seputih atau lebih cerah dari Maryam) dengan pipi merona lembut',
    hairOrHijab: 'Berkerudung (hijab) lembut warna hijau sage toska menutup rapi',
    eyes: 'Mata cokelat lembut dan penuh kasih',
    outfit: 'Tunik lengan panjang longgar dusty-rose dan rok panjang krem hangat',
    expressions: ['Senyum hangat', 'Tersenyum gembira', 'Mendengar tenang', 'Bangga penuh kasih'],
  },
  promptSpec:
    "the exact same warm loving 30-year-old Indonesian mother Umma from the reference image: wearing a modest softly draped sage-teal hijab (kerudung) neatly covering hair and neck, very fair luminous porcelain-ivory skin (as fair or even slightly fairer than Maryam's bright fair skin), kind expressive dark brown eyes, soft pale-pink rosy cheeks, wearing a loose dusty-rose long-sleeve tunic blouse and a soft warm cream ankle-length skirt, barefoot indoors, warm gouache and soft watercolor children's picture book style",
};

export const CHARACTER_ASSETS: CharacterAsset[] = [
  ZAIN_CHARACTER_ASSET,
  MARYAM_CHARACTER_ASSET,
  AYAH_CHARACTER_ASSET,
  IBU_CHARACTER_ASSET,
];

/** Persist character asset catalog into browser localStorage memory */
export function syncCharacterAssetsToMemory() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CHARACTER_MEMORY_KEY,
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        count: CHARACTER_ASSETS.length,
        assets: CHARACTER_ASSETS.map(({ id, name, ageLabel, role, referenceImage, promptSpec }) => ({
          id,
          name,
          ageLabel,
          role,
          referenceImage,
          promptSpec,
        })),
      }),
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadCharacterNotes(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CHARACTER_NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveCharacterNotes(notes: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CHARACTER_NOTES_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage quota errors
  }
}
