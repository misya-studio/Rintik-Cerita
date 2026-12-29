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
    name: 'Kamar Tidur Maryam',
    zoneLabel: 'Area Istirahat Maryam',
    connectionHint: 'Suasana tenang untuk cerita pengantar tidur & rutinitas Maryam',
    referenceImage: './src/assets/images/room_kamar_anak_1798297846936.jpg',
    referenceAlt:
      'Ilustrasi kosong kamar tidur Maryam dengan ranjang kayu berselimut patchwork biru-krem, karpet bundar sage, relung duduk baca, rak mainan Montessori rendah, dan gantungan bintang bulan',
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
      "inside the exact same cozy girl's bedroom for Maryam (Kamar Tidur Maryam Rumah Zen) from the reference image: warm wooden plank floor with a round woven cream-and-sage rug, neat wooden bed with sky-blue and cream patchwork quilt and cute cushion, wooden star-and-moon mobile hanging above the bed, wide wooden-framed window with tied cream curtains overlooking green trees, two low Montessori wooden toy shelves holding colorful blocks, picture books, and plush bunnies, a recessed cushioned reading nook on the left with mustard and dusty-rose pillows, and a small wooden clothes rack, warm gouache and soft watercolor children's picture book style",
  },
  {
    id: 'kamar-zen',
    name: 'Kamar Tidur Zen',
    zoneLabel: 'Area Istirahat Zen',
    connectionHint: 'Tata letak berbeda dengan kamar Maryam, bernuansa biru-mustard & dunia balap',
    referenceImage: './src/assets/images/room_kamar_zen_v2_1798554974885.jpg',
    referenceAlt:
      'Ilustrasi kosong kamar tidur Zen dengan tata letak unik: kasur di kiri lengkap boneka kucing hitam dan selimut biru-mustard, rak besar tengah berisi koleksi mobil Hot Wheels, figur ala Pokemon, robot kayu, dan buku, trek loop balap oranye di karpet jalanan, serta jendela dan meja belajar di kanan',
    accentColor: '#2563EB',
    keyElements: [
      'Kasur kayu di sisi kiri dengan selimut biru-mustard & boneka kucing hitam',
      'Trek balap loop oranye (gaya Hot Wheels) di atas karpet motif jalanan',
      'Rak tengah berisi barisan mobil balap mini, buku, figur monster lucu, & robot kayu',
      'Jendela besar & meja belajar kayu kecil berlampu mustard di sisi kanan',
      'Bingkai gambar mobil balap merah & roket di dinding krem',
    ],
    palette: [
      { label: 'Biru Sabak', hex: '#7191A9' },
      { label: 'Trek Oranye', hex: '#E67A39' },
      { label: 'Mustard Hangat', hex: '#DFBA69' },
      { label: 'Kucing Hitam', hex: '#383635' },
    ],
    promptSpec:
      "inside the exact same cozy 5-year-old boy's bedroom for Zen (Kamar Tidur Zen Rumah Zen) from the reference image — completely different layout from Maryam's bedroom with NO recessed wall nook: warm honey wooden plank floor, wooden single bed along the LEFT wall with slate-blue, mustard-yellow, and cream striped/patchwork quilt, navy pillow, and a cute fluffy BLACK CAT plush doll sitting next to a tiny yellow plush toy; tall warm-wood open bookcase centered on the BACK wall filled with miniature die-cast racing cars lined neatly across the top shelf, upright colorful picture books, friendly yellow, blue, and coral-orange pocket-monster-style figurines, wooden robots, and woven storage baskets below, with framed red race-car and rocket watercolor prints on the wall above; rectangular cream-and-blue road-track rug in the CENTER featuring an orange plastic toy car loop race track (Hot Wheels style) with tiny toy cars parked beside it; wide wooden-framed window with slate-blue and cream curtains on the RIGHT wall overlooking lush green tropical trees, and a small wooden kids' study desk and chair underneath holding colored pencils, sketchbook, and a mustard desk lamp, warm gouache and soft watercolor children's picture book style",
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
    connectionHint: 'Fasad asli Rumah Zen untuk adegan berangkat, pulang, & main di halaman',
    referenceImage: './src/assets/images/room_teras_real_1798473942481.jpg',
    referenceAlt:
      'Ilustrasi eksterior Rumah Zen sesuai foto asli dengan kanopi klasik krem-terakota, dua pilar putih berlampu lentera, pintu ganda kayu ukir berornamen besi, batu alam krem, jalur batu lengkung, pohon kamboja, monstera, dan kendi air mancur taman',
    accentColor: '#E45B47',
    keyElements: [
      'Kanopi datar klasik krem-terakota & atap genteng terakota',
      'Dua pilar kotak krem berprofil lengkap dengan lampu lentera dinding & gantung',
      'Pintu ganda kayu ukir berpanel kaca besi tempa, kursi rotan, & pot monstera',
      'Dinding bawah & pagar kanan dari batu alam krem hangat',
      'Jalur batu alam lengkung, kamboja putih, tanaman puring, & kendi air mancur',
    ],
    palette: [
      { label: 'Kanopi Terakota', hex: '#C66A43' },
      { label: 'Batu Alam Krem', hex: '#E5D3B3' },
      { label: 'Daun Puring', hex: '#8F334A' },
      { label: 'Taman Tropis', hex: '#6F995B' },
    ],
    promptSpec:
      "outside the exact same real Indonesian family house (Teras & Halaman Depan Rumah Zen) from the reference illustration: warm cream-beige textured upper plaster walls with light tan natural stacked-stone cladding along the lower wall and column bases, grand flat classic cream-and-terracotta molded front porch canopy overhang with pitched terracotta clay tile roof rising on the left, two tall square white-cream fluted pillars each with a dark bronze wall lantern plus a hanging vintage black pendant lantern centered beneath the porch ceiling, double carved wooden front doors with arched wrought-iron glass panels flanked by two tall narrow dark-brown vertical glass windows with sheer curtains and small horizontal vents above, terracotta-tiled veranda with two wide steps, two curved wooden armchairs with tiny round side table on the left and potted green monstera in a white ceramic pot on the right, left wing wall with two narrow vertical windows under a classic white cornice canopy and blooming white frangipani tree on the curved brick-paved driveway, curved grey natural stone walkway framed by red-burgundy croton and green shrubs with soft garden lights, right-side tan stacked-stone garden wall with stepping stones, banana leaves peeking above, and a terracotta clay water-urn fountain over river pebbles, warm gouache and soft watercolor children's picture book style",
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
