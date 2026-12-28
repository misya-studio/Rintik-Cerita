/**
 * Permanent Home Room & Space Asset Registry for Rintik Cerita (Rumah Zen).
 * All 6 empty architectural reference illustrations live in `/src/assets/images/`
 * and sync into `localStorage` memory so future Seri Emosi stories reuse the exact
 * same floorplan, warm Indonesian home palette, furniture, and natural light.
 */

export interface RoomAsset {
  id: string;
  name: string;
  zoneLabel: string;
  connectionHint: string;
  referenceImage: string;
  referenceAlt: string;
  accentColor: string;
  keyElements: string[];
  palette: { label: string; hex: string }[];
  /** Consistent prompt snippet reused verbatim across future illustrations */
  promptSpec: string;
}

const ROOM_MEMORY_KEY = 'kisah_ceria_room_assets_v1';
const ROOM_NOTES_KEY = 'kisah_ceria_room_notes_v1';

export const ROOM_ASSETS: RoomAsset[] = [
  {
    id: 'ruang-keluarga',
    name: 'Ruang Keluarga',
    zoneLabel: 'Area Utama · Lantai Tengah',
    connectionHint: 'Terhubung langsung melalui pintu lengkung kiri ke Dapur & Ruang Makan',
    referenceImage: './src/assets/images/room_ruang_keluarga_1798297848463.jpg',
    referenceAlt:
      'Ilustrasi kosong ruang keluarga Rumah Zen dengan lantai kayu hangat, karpet krem berumbai, sofa kayu berbantal mustard dan toska, jendela besar ke taman tropis, dan pintu lengkung menuju ruang makan',
    accentColor: '#0F766E',
    keyElements: [
      'Karpet tenun krem berumbai di tengah lantai kayu madu',
      'Jendela geser kayu besar dengan tirai krem & biru lembut',
      'Sofa kayu ukir berbantal mustard & toska di sisi kanan',
      'Lampu berdiri hangat, pot tanaman pisang, & rak buku rendah',
      'Pintu lengkung di kiri menuju area dapur & ruang makan',
    ],
    palette: [
      { label: 'Dinding Krem', hex: '#F6EBD8' },
      { label: 'Kayu Madu', hex: '#C8925A' },
      { label: 'Toska Bantal', hex: '#639698' },
      { label: 'Mustard Hangat', hex: '#E3B04B' },
    ],
    promptSpec:
      "inside the exact same Indonesian family living room (Ruang Keluarga Rumah Zen) from the reference image: warm honey wooden plank floor, large cream woven tassel rug in the center, wide wooden-framed sliding glass doors/window with tied cream curtain on the left and soft slate-blue curtain on the right overlooking lush tropical Indonesian garden, wooden-carved sofa with mustard-yellow and teal cushions on the right, family photo frames on the right wall, tall potted banana-leaf plant and standing floor lamp on the left, low wooden bookshelf, and an arched open doorway on the far left connecting to the dining room, warm gouache and soft watercolor children's picture book style",
  },
  {
    id: 'dapur-makan',
    name: 'Dapur & Ruang Makan',
    zoneLabel: 'Area Belakang Kiri',
    connectionHint: 'Dihubungkan dari pintu lengkung kiri Ruang Keluarga',
    referenceImage: './src/assets/images/room_dapur_makan_1798297846572.jpg',
    referenceAlt:
      'Ilustrasi kosong dapur dan ruang makan Rumah Zen dengan kabinet hijau sage, keramik dinding krem, kompor dengan teko, jendela ke taman tropis, dan meja makan kayu empat kursi',
    accentColor: '#5B8A72',
    keyElements: [
      'Meja makan kayu hangat 4 kursi di atas karpet tenun',
      'Kabinet bawah hijau sage & keramik backsplash kotak krem',
      'Teko di kompor dua tungku, talenan kayu, & toples bumbu',
      'Rak dinding terbuka dengan piring dan cangkir pastel',
      'Jendela kayu menghadap tanaman hijau tropis',
    ],
    palette: [
      { label: 'Hijau Sage', hex: '#94A98B' },
      { label: 'Keramik Krem', hex: '#F2E7D3' },
      { label: 'Kayu Ek', hex: '#CA9357' },
      { label: 'Cangkir Pastel', hex: '#E5B4B0' },
    ],
    promptSpec:
      "inside the exact same cozy Indonesian family kitchen and dining room (Dapur & Ruang Makan Rumah Zen) from the reference image: cream square tile backsplash, soft sage-green lower kitchen cabinets, warm wood countertop with whistling kettle on a two-burner stove, ceramic spice jars, wooden cutting board, floating wooden shelves with pastel plates and mugs, wooden 4-seat dining table on a woven rug with a bowl of bananas and oranges, large wooden casement window overlooking green tropical garden leaves, tall potted banana plant, warm gouache and soft watercolor children's picture book style",
  },
  {
    id: 'kamar-anak',
    name: 'Kamar Tidur Zen & Maryam',
    zoneLabel: 'Area Istirahat Anak',
    connectionHint: 'Suasana tenang untuk cerita pengantar tidur & rutinitas pagi',
    referenceImage: './src/assets/images/room_kamar_anak_1798297846936.jpg',
    referenceAlt:
      'Ilustrasi kosong kamar tidur bersama Zen dan Maryam dengan ranjang kayu berselimut patchwork biru-krem, karpet bundar sage, relung duduk baca, rak mainan Montessori rendah, dan gantungan bintang bulan',
    accentColor: '#3B82F6',
    keyElements: [
      'Ranjang kayu berselimut patchwork biru langit & krem',
      'Gantungan kayu bintang dan bulan sabit di langit-langit',
      'Karpet bundar tenun krem beraksen hijau sage',
      'Dua rak mainan Montessori rendah (balok, buku, boneka kelinci)',
      'Relung duduk baca empuk berbantal mustard & dusty-rose',
    ],
    palette: [
      { label: 'Biru Selimut', hex: '#A4C3D8' },
      { label: 'Hijau Sage', hex: '#B4C3AB' },
      { label: 'Dusty Rose', hex: '#CFA3A0' },
      { label: 'Kayu Hangat', hex: '#C9955E' },
    ],
    promptSpec:
      "inside the exact same cozy shared children's bedroom for Zen and Maryam (Kamar Tidur Anak Rumah Zen) from the reference image: warm wooden plank floor with a round woven cream-and-sage rug, neat wooden bed with sky-blue and cream patchwork quilt and cute cushion, wooden star-and-moon mobile hanging above the bed, wide wooden-framed window with tied cream curtains overlooking green trees, two low Montessori wooden toy shelves holding colorful blocks, picture books, and plush bunnies, a recessed cushioned reading nook on the left with mustard and dusty-rose pillows, and a small wooden clothes rack, warm gouache and soft watercolor children's picture book style",
  },
  {
    id: 'sudut-baca',
    name: 'Sudut Baca & Bermain',
    zoneLabel: 'Area Tenang Keluarga',
    connectionHint: 'Cocok untuk cerita menenangkan emosi, menggambar, & mendongeng',
    referenceImage: './src/assets/images/room_sudut_baca_1798297852789.jpg',
    referenceAlt:
      'Ilustrasi kosong sudut baca Rumah Zen dengan tenda kanopi krem berlampu kerlip hangat, bantal lantai warna-warni, rak buku anak hadap depan, keranjang balok, dan meja gambar rendah',
    accentColor: '#D97706',
    keyElements: [
      'Tenda kanopi krem berhiaskan lampu kerlip kuning hangat',
      'Tumpukan bantal lantai toska, mustard, & dusty-rose',
      'Rak buku anak rendah hadap depan di bawah jendela',
      'Meja gambar kayu mungil dengan dua kursi & toples krayon',
      'Keranjang rotan berisi balok kayu & boneka kelinci',
    ],
    palette: [
      { label: 'Cahaya Lampu', hex: '#F6D77B' },
      { label: 'Kanopi Krem', hex: '#F3E7D4' },
      { label: 'Bantal Toska', hex: '#639698' },
      { label: 'Rose Hangat', hex: '#CE928E' },
    ],
    promptSpec:
      "inside the exact same cozy family reading and play nook (Sudut Baca & Bermain Rumah Zen) from the reference image: cream woven tassel rug on honey wood floor, charming cream cotton canopy tent draped with warm yellow fairy lights in the left corner filled with teal, mustard, and dusty-rose floor cushions, low front-facing wooden picture book rack below a wide wooden-framed window overlooking green garden foliage, two woven baskets filled with colorful wooden blocks and a plush bunny, tiny low wooden craft table with two small chairs, a jar of wax crayons, and drawing paper, warm gouache and soft watercolor children's picture book style",
  },
  {
    id: 'teras-taman',
    name: 'Teras & Halaman Depan',
    zoneLabel: 'Area Luar Rumah',
    connectionHint: 'Fasad utama Rumah Zen untuk adegan berangkat, pulang, & main di halaman',
    referenceImage: './src/assets/images/room_teras_taman_1798297849498.jpg',
    referenceAlt:
      'Ilustrasi eksterior Rumah Zen bergaya rumah Indonesia hangat beratap genteng terakota, dinding krem, teras berpilar kayu dengan dua kursi, pot monstera, pohon kamboja, dan pagar rendah taman',
    accentColor: '#E45B47',
    keyElements: [
      'Dinding krem hangat & atap genteng terakota khas Indonesia',
      'Teras teduh berpilar kayu dengan pintu utama & jendela jalusi',
      'Dua kursi kayu teras & meja kecil untuk santai sore',
      'Pot monstera, daun pisang, & pohon kamboja berbunga putih',
      'Batu pijakan di halaman rumput hijau dengan pagar kayu rendah',
    ],
    palette: [
      { label: 'Atap Terakota', hex: '#C66A43' },
      { label: 'Dinding Krem', hex: '#F6EBDA' },
      { label: 'Rumput Taman', hex: '#90B475' },
      { label: 'Langit Biru', hex: '#A5D2EB' },
    ],
    promptSpec:
      "outside the exact same charming modest Indonesian family house (Teras & Halaman Depan Rumah Zen) from the reference image: warm cream plaster walls, traditional terracotta clay pitched tile roof, wide shaded tiled front veranda with wooden pillars, warm wooden front door and louvered wooden-framed windows with cream curtains, two cozy wooden terrace chairs and a tiny side table, potted monstera, banana plant, and white frangipani tree, stepping stones across a sunny green lawn with low cream wooden picket fence and soft pastel flowers, blue sky with fluffy white clouds, warm gouache and soft watercolor children's picture book style",
  },
  {
    id: 'kamar-mandi',
    name: 'Kamar Mandi Ceria',
    zoneLabel: 'Area Kebersihan Anak',
    connectionHint: 'Cocok untuk cerita rutinitas cuci tangan, sikat gigi, & mandi sore',
    referenceImage: './src/assets/images/room_kamar_mandi_1798297850275.jpg',
    referenceAlt:
      'Ilustrasi kosong kamar mandi keluarga ramah anak dengan keramik mint-aqua dan krem, wastafel kayu dengan bangku pijakan anak, dua gelas sikat gigi, handuk sage dan dusty-rose, serta bebek karet kuning',
    accentColor: '#0EA5A4',
    keyElements: [
      'Dinding keramik subway warna mint-aqua & krem hangat',
      'Meja wastafel kayu madu lengkap dengan cermin bundar',
      'Bangku pijakan kayu kecil untuk Zen & Maryam',
      'Dua gelas sikat gigi (biru tua & biru muda) serta sabun beruang',
      'Handuk sage & dusty-rose serta area shower dengan bebek karet kuning',
    ],
    palette: [
      { label: 'Mint Aqua', hex: '#A9D3CC' },
      { label: 'Keramik Krem', hex: '#F4EBDC' },
      { label: 'Kayu Madu', hex: '#C69057' },
      { label: 'Bebek Kuning', hex: '#F2C14E' },
    ],
    promptSpec:
      "inside the exact same bright cheerful toddler-friendly Indonesian family bathroom (Kamar Mandi Ceria Rumah Zen) from the reference image: soft mint-aqua and warm cream subway wall tiles, matte cream floor tiles, honey-wood sink vanity with round wooden-framed mirror, cute small wooden toddler step-stool in front of the sink, navy and sky-blue toothbrush cups with toothbrushes and a cute bear soap, hanging sage-teal and dusty-rose cotton towels on wooden pegs, clean tiled shower nook with a cloud bath mat and yellow rubber ducky on a wooden shelf, bright daylight from a high frosted window, warm gouache and soft watercolor children's picture book style",
  },
];

/** Persist room asset catalog into browser localStorage memory */
export function syncRoomAssetsToMemory() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      ROOM_MEMORY_KEY,
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        count: ROOM_ASSETS.length,
        homeName: 'Rumah Zen',
        assets: ROOM_ASSETS.map(({ id, name, zoneLabel, connectionHint, referenceImage, promptSpec }) => ({
          id,
          name,
          zoneLabel,
          connectionHint,
          referenceImage,
          promptSpec,
        })),
      }),
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadRoomNotes(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ROOM_NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveRoomNotes(notes: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ROOM_NOTES_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage quota errors
  }
}
