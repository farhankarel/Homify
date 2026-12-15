/**
 * Starter catalog of products typically found in an Indonesian household / grocery store (warung, minimarket, pasar),
 * so people can pick items instead of typing them. Brand names are generic shopping-list labels; users can still add their own items.
 * `area` is a room category (see onboarding AREAS) used to pre-tag the item with the household's matching room.
 */
export type CatalogItem = { name: string; unit: string; location: string; area: string; category: string };
type Row = readonly [name: string, unit: string, location?: string];

const group = (category: string, area: string, location: string, rows: Row[]): CatalogItem[] =>
  rows.map(([name, unit, loc]) => ({ name, unit, location: loc ?? location, area, category }));

const ALL: CatalogItem[] = [
  ...group("Bumbu Dapur", "Kitchen", "Pantry", [
    ["Bawang Merah", "kg"], ["Bawang Putih", "kg"], ["Bawang Bombay", "pcs"], ["Cabai Merah", "kg", "Fridge"], ["Cabai Rawit", "g", "Fridge"], ["Cabai Hijau", "g", "Fridge"],
    ["Jahe", "g"], ["Kunyit", "g"], ["Lengkuas", "g"], ["Kencur", "g"], ["Serai", "pack", "Fridge"], ["Daun Salam", "pack", "Fridge"], ["Daun Jeruk", "pack", "Fridge"],
    ["Kemiri", "g"], ["Tomat", "kg", "Fridge"], ["Daun Bawang", "pack", "Fridge"], ["Seledri", "pack", "Fridge"],
  ]),
  ...group("Bumbu Kering & Penyedap", "Kitchen", "Pantry", [
    ["Garam", "pack"], ["Gula Merah", "pack"], ["Merica Bubuk", "pack"], ["Lada Hitam", "pack"], ["Ketumbar Bubuk", "pack"], ["Kunyit Bubuk", "pack"], ["Jintan", "pack"], ["Pala", "pack"],
    ["Kayu Manis", "pack"], ["Cengkeh", "pack"], ["Bubuk Cabai", "pack"], ["Terasi", "pcs"], ["Asam Jawa", "pack"], ["Royco Kaldu Ayam", "pack"], ["Royco Kaldu Sapi", "pack"],
    ["Masako Ayam", "pack"], ["Masako Sapi", "pack"], ["Penyedap Rasa (Sasa/Ajinomoto)", "pack"], ["Kaldu Jamur", "pack"], ["Bumbu Racik Nasi Goreng", "pouch"], ["Bumbu Racik Ayam Goreng", "pouch"],
    ["Bumbu Instan Rendang", "pouch"], ["Bumbu Instan Soto", "pouch"], ["Bumbu Pecel", "pack"], ["Bubuk Kari", "pack"],
  ]),
  ...group("Bahan Pokok", "Kitchen", "Pantry", [
    ["Beras", "kg"], ["Gula Pasir", "kg"], ["Tepung Terigu", "kg"], ["Tepung Beras", "pack"], ["Tepung Maizena", "pack"], ["Tepung Tapioka", "pack"], ["Tepung Bumbu Serbaguna", "pack"],
    ["Telur Ayam", "kg", "Fridge"], ["Mie Telur Kering", "pack"], ["Bihun", "pack"], ["Soun", "pack"], ["Makaroni", "pack"], ["Spageti", "pack"], ["Roti Tawar", "pack"],
    ["Oatmeal", "box"], ["Kacang Hijau", "pack"], ["Kacang Tanah", "pack"], ["Kedelai", "pack"], ["Ragi Instan", "pack"], ["Baking Powder", "pack"],
  ]),
  ...group("Minyak, Saus & Kecap", "Kitchen", "Pantry", [
    ["Minyak Goreng", "L"], ["Minyak Wijen", "bottle"], ["Minyak Zaitun", "bottle"], ["Kecap Manis", "bottle"], ["Kecap Asin", "bottle"], ["Saus Sambal", "bottle"], ["Saus Tomat", "bottle"],
    ["Saus Tiram", "bottle"], ["Sambal Botol", "bottle"], ["Mayones", "pouch"], ["Cuka", "bottle"], ["Santan Instan", "pack"], ["Margarin", "pack", "Fridge"], ["Mentega", "pack", "Fridge"],
    ["Pasta Tomat", "can"], ["Selai Roti", "bottle"], ["Meses Cokelat", "pack"],
  ]),
  ...group("Mie & Makanan Instan", "Kitchen", "Pantry", [
    ["Mie Instan Goreng", "pack"], ["Mie Instan Kuah", "pack"], ["Mie Instan Cup", "pcs"], ["Sarden Kaleng", "can"], ["Kornet Kaleng", "can"], ["Bubur Instan", "pack"], ["Sereal Sarapan", "box"],
    ["Biskuit", "pack"], ["Wafer", "pack"], ["Krupuk", "pack"], ["Kacang Kemasan", "pack"], ["Keripik", "pack"],
  ]),
  ...group("Protein & Olahan", "Kitchen", "Fridge", [
    ["Ayam Fillet", "kg"], ["Ayam Utuh", "kg"], ["Paha Ayam", "kg"], ["Daging Sapi", "kg", "Freezer"], ["Daging Giling", "kg", "Freezer"], ["Ikan Segar", "kg", "Freezer"], ["Udang", "kg", "Freezer"],
    ["Tahu", "pack"], ["Tempe", "pack"], ["Sosis", "pack", "Freezer"], ["Nugget", "pack", "Freezer"], ["Bakso", "pack", "Freezer"], ["Telur Puyuh", "pack"], ["Keju", "pack"], ["Yogurt", "pcs"],
  ]),
  ...group("Sayur & Buah", "Kitchen", "Fridge", [
    ["Kangkung", "pack"], ["Bayam", "pack"], ["Sawi Hijau", "pack"], ["Kol", "pcs"], ["Wortel", "kg"], ["Kentang", "kg", "Pantry"], ["Buncis", "pack"], ["Brokoli", "pcs"], ["Timun", "pcs"],
    ["Terong", "pcs"], ["Labu Siam", "pcs"], ["Jagung Manis", "pcs"], ["Pisang", "pack", "Pantry"], ["Jeruk", "kg"], ["Apel", "kg"], ["Semangka", "pcs"], ["Alpukat", "pcs"], ["Lemon / Jeruk Nipis", "pcs"],
  ]),
  ...group("Minuman", "Kitchen", "Pantry", [
    ["Air Mineral Galon", "pcs"], ["Air Mineral Botol", "pack"], ["Teh Celup", "box"], ["Teh Bubuk", "pack"], ["Kopi Bubuk", "pack"], ["Kopi Sachet", "pack"], ["Susu UHT", "pack"], ["Susu Kental Manis", "can"],
    ["Susu Bubuk", "box"], ["Sirup", "bottle"], ["Minuman Cokelat Bubuk", "pack"], ["Teh Botol", "pack"], ["Jus Kemasan", "pack"],
  ]),
  ...group("Sabun Cuci & Pembersih", "Laundry Room", "Laundry area", [
    ["Rinso Deterjen Bubuk", "pack"], ["So Klin Cair", "pack"], ["So Klin Pewangi", "pack"], ["Attack Deterjen", "pack"], ["Daia Deterjen", "pack"], ["Molto Pelembut Pakaian", "pack"],
    ["Downy Pelembut Pakaian", "pack"], ["Pemutih Pakaian (Bayclin)", "bottle"], ["Pewangi Pakaian", "bottle"], ["Sabun Cuci Batang", "pcs"], ["Pengharum Lemari / Kapur Barus", "pack"],
  ]),
  ...group("Perlengkapan Cuci Piring", "Kitchen", "Sink", [
    ["Sunlight Sabun Cuci Piring", "pouch"], ["Mama Lemon Sabun Cuci Piring", "pouch"], ["Spons Cuci Piring", "pack"], ["Sabut Cuci Piring", "pack"], ["Kain Lap Dapur", "pcs"], ["Tisu Dapur", "pack"],
    ["Sarung Tangan Karet", "pcs"],
  ]),
  ...group("Pembersih Rumah", "Other", "Cabinet", [
    ["Wipol Karbol Pembersih Lantai", "pouch"], ["Super Pel Pembersih Lantai", "pouch"], ["Bayclin Pemutih", "bottle"], ["Porstex / Vixal Pembersih Kamar Mandi", "bottle"], ["Pembersih Kaca", "bottle"],
    ["Stella Pengharum Ruangan", "pcs"], ["Baygon Semprot Anti Nyamuk", "pcs"], ["Obat Nyamuk Bakar", "box"], ["Kantong Sampah", "pack"], ["Pel / Kain Pel", "pcs"], ["Sapu", "pcs"], ["Sikat Lantai", "pcs"],
  ]),
  ...group("Perawatan Diri", "Bathroom", "Bathroom", [
    ["Sabun Mandi Batang (Lifebuoy/Lux)", "pcs"], ["Sabun Mandi Cair", "bottle"], ["Sampo", "bottle"], ["Kondisioner", "bottle"], ["Pasta Gigi", "pcs"], ["Sikat Gigi", "pcs"], ["Obat Kumur", "bottle"],
    ["Sabun Cuci Tangan", "bottle"], ["Hand Sanitizer", "bottle"], ["Deodoran", "pcs"], ["Body Lotion", "bottle"], ["Tisu Toilet", "pack"], ["Tisu Wajah", "pack"], ["Pembalut", "pack"], ["Pencukur", "pack"], ["Cotton Bud", "box"],
  ]),
  ...group("Kids & Baby", "Kids Room", "Cabinet", [
    ["Jumper Newborn", "pcs"], ["Baju Lengan Panjang Bayi", "pcs"], ["Celana Panjang Bayi", "pcs"], ["Sleepsuit", "pcs"], ["Baju Pulang Bayi", "pcs"], ["Singlet Bayi", "pcs"],
    ["Kaos Kaki Bayi", "pcs"], ["Sarung Tangan Bayi", "pcs"], ["Topi Bayi", "pcs"], ["Bedong", "pcs"], ["Swaddle Blanket", "pcs"],
  ]),
  ...group("Kids & Baby", "Kids Room", "Shelf", [
    ["Popok Newborn", "pack"], ["Tisu Basah Newborn", "pack"], ["Kapas Bulat", "pack"], ["Cotton Pads", "pack"], ["Diaper Cream", "pcs"], ["Changing Mat Portable", "pcs"],
    ["Kantong Plastik Baju Kotor", "pack"], ["Kantong Popok Kotor", "pack"],
  ]),
  ...group("Kids & Baby", "Kids Room", "Bathroom", [
    ["Handuk Bayi", "pcs"], ["Waslap Bayi", "pcs"], ["Baby Gentle Wash", "bottle"],
  ]),
  ...group("Kids & Baby", "Kids Room", "Shelf", [
    ["Susu Formula", "box"], ["Popok Bayi", "pack"], ["Tisu Basah", "pack"], ["Bubur Bayi", "box"], ["Minyak Telon", "bottle"], ["Bedak Bayi", "pcs"], ["Sabun Bayi", "bottle"], ["Botol Susu", "pcs"],
  ]),
  ...group("Kesehatan & P3K", "Other", "Cabinet", [
    ["Paracetamol", "box"], ["Minyak Kayu Putih", "bottle"], ["Balsem", "pcs"], ["Betadine", "bottle"], ["Plester Luka", "box"], ["Masker", "box"], ["Vitamin C", "box"], ["Obat Flu / Batuk", "box"], ["Termometer", "pcs"],
  ]),
  ...group("Perlengkapan Rumah", "Other", "Shelf", [
    ["Gas Elpiji 3 kg", "pcs"], ["Baterai AA", "pack"], ["Baterai AAA", "pack"], ["Lampu LED", "pcs"], ["Korek Api", "pcs"], ["Lilin", "pack"], ["Plastik Klip", "pack"], ["Aluminium Foil", "pcs"],
    ["Plastic Wrap", "pcs"], ["Kertas Roti / Baking Paper", "pcs"], ["Tusuk Gigi", "box"], ["Kantong Plastik", "pack"], ["Lakban", "pcs"],
  ]),
  // ── Mom & Baby store range ──
  ...group("Kids & Baby", "Kids Room", "Shelf", [
    // makan & minum
    ["Susu Formula Newborn 0-6 Bulan", "box"], ["Susu Formula Tahap 2 (6-12 Bulan)", "box"], ["Susu Formula Tahap 3 (1-3 Tahun)", "box"], ["Susu Pertumbuhan Anak", "box"],
    ["Botol Susu Anti Kolik", "pcs"], ["Dot Botol Newborn", "pcs"], ["Dot Botol Silikon", "pcs"], ["Sikat Botol & Dot", "pcs"], ["Sabun Pencuci Botol Bayi", "bottle"],
    ["Sterilizer Botol", "pcs"], ["Pemanas Botol (Bottle Warmer)", "pcs"], ["Termos Susu Bayi", "pcs"], ["Dot Empeng (Pacifier)", "pcs"], ["Tempat Dot Empeng", "pcs"],
    ["Bubur Bayi Instan", "box"], ["Biskuit Bayi", "pack"], ["Puree Bayi", "pouch"], ["Snack Bayi (Melt Biscuit)", "pack"], ["Sereal Bayi", "box"],
    ["Mangkuk Makan Bayi", "pcs"], ["Sendok Silikon Bayi", "pcs"], ["Piring Suction Bayi", "pcs"], ["Baby Food Maker", "pcs"], ["Wadah Penyimpan MPASI", "pcs"],
    ["Training Cup / Sippy Cup", "pcs"], ["Gelas Sedotan Anak", "pcs"], ["Celemek Makan Bayi (Bib)", "pcs"], ["Slabber / Waterproof Bib", "pcs"], ["Kursi Makan Bayi (High Chair)", "pcs"],
    ["Botol Minum Anak", "pcs"], ["Kotak Bekal Anak", "pcs"],
    // popok & kebersihan
    ["Popok Perekat (Tape)", "pack"], ["Popok Celana (Pants)", "pack"], ["Popok Malam", "pack"], ["Popok Kain", "pcs"], ["Popok Renang", "pack"], ["Perlak / Alas Ompol", "pcs"], ["Tisu Kering Bayi", "pack"],
    ["Tempat Sampah Popok", "pcs"], ["Diaper Bag / Tas Bayi", "pcs"], ["Potty Training / Pispot Anak", "pcs"], ["Dudukan Toilet Anak", "pcs"],
    // mandi & skincare
    ["Shampoo Bayi", "bottle"], ["Baby Hair & Body Wash", "bottle"], ["Lotion Bayi", "bottle"], ["Baby Oil", "bottle"], ["Baby Cologne", "bottle"], ["Sunscreen Bayi", "pcs"],
    ["Minyak Kayu Putih Bayi", "bottle"], ["Lotion Anti Nyamuk Bayi", "bottle"], ["Krim Pelembap Bayi", "pcs"], ["Bak Mandi Bayi", "pcs"], ["Kursi Mandi Bayi", "pcs"], ["Gayung Mandi Bayi", "pcs"],
    ["Termometer Air Mandi", "pcs"], ["Handuk Berkerudung Bayi", "pcs"], ["Sikat & Sisir Rambut Bayi", "pcs"], ["Gunting Kuku Bayi", "pcs"], ["Cotton Bud Bayi", "box"], ["Deterjen Pakaian Bayi", "bottle"], ["Pelembut Pakaian Bayi", "bottle"],
    // kesehatan
    ["Termometer Digital Bayi", "pcs"], ["Termometer Dahi (Infrared)", "pcs"], ["Alat Penyedot Ingus (Nasal Aspirator)", "pcs"], ["Tetes Hidung Saline", "bottle"], ["Obat Demam Bayi (Sirup)", "bottle"],
    ["Plester Kompres Demam", "box"], ["Vitamin D Bayi", "bottle"], ["Probiotik Bayi", "box"], ["Gripe Water", "bottle"], ["Salep Gigitan Nyamuk Bayi", "pcs"], ["Pipet Obat Bayi", "pcs"], ["Humidifier", "pcs"], ["Masker Anak", "box"],
    // tidur & perlengkapan
    ["Kasur Bayi", "pcs"], ["Bantal Bayi", "pcs"], ["Guling Bayi", "pcs"], ["Sprei Bayi", "pcs"], ["Kelambu Bayi", "pcs"], ["Selimut Bayi", "pcs"], ["Sleeping Bag Bayi", "pcs"], ["Box Bayi (Crib)", "pcs"],
    ["Bouncer / Baby Rocker", "pcs"], ["Stroller", "pcs"], ["Baby Carrier / Gendongan", "pcs"], ["Kain Gendong", "pcs"], ["Car Seat", "pcs"], ["Baby Monitor", "pcs"], ["Lampu Tidur Bayi", "pcs"],
    ["Pagar Pengaman Bayi (Baby Gate)", "pcs"], ["Pelindung Sudut Meja", "pack"], ["Penutup Stop Kontak", "pack"], ["Playmat / Matras Bermain", "pcs"], ["Baby Walker", "pcs"],
    // pakaian tambahan
    ["Piyama Bayi", "pcs"], ["Romper / Baju Kodok Bayi", "pcs"], ["Bodysuit Bayi", "pcs"], ["Kaos Bayi", "pcs"], ["Celana Pendek Bayi", "pcs"], ["Jaket Bayi", "pcs"], ["Sweater Bayi", "pcs"],
    ["Bando & Aksesori Rambut Bayi", "pcs"], ["Sepatu Bayi (Prewalker)", "pcs"], ["Kain Lap Muslin", "pcs"],
    // mainan
    ["Mainan Gigitan (Teether)", "pcs"], ["Mainan Kerincingan (Rattle)", "pcs"], ["Buku Kain Bayi", "pcs"], ["Buku Bayi High Contrast", "pcs"], ["Mobile Gantung Bayi", "pcs"],
    ["Balok Susun", "pcs"], ["Mainan Mandi Bayi", "pcs"], ["Mainan Edukasi Anak", "pcs"],
  ]),
  ...group("Mom & Maternity", "Bedroom", "Cabinet", [
    // menyusui
    ["Pompa ASI Manual", "pcs"], ["Pompa ASI Elektrik", "pcs"], ["Corong Pompa ASI (Breast Shield)", "pcs"], ["Botol Penyimpan ASI", "pcs"], ["Kantong ASI (Breastmilk Bag)", "pack", "Freezer"],
    ["Cooler Bag ASI", "pcs"], ["Ice Gel Cooler Bag", "pcs"], ["Breast Pad (Pelapis Bra Menyusui)", "box"], ["Pelindung Puting (Nipple Shield)", "pcs"], ["Krim Puting (Nipple Cream)", "pcs"],
    ["Bra Menyusui", "pcs"], ["Baju Menyusui", "pcs"], ["Apron / Nursing Cover Menyusui", "pcs"], ["Bantal Menyusui", "pcs"], ["Pelancar ASI (ASI Booster)", "box"], ["Teh Pelancar ASI", "box"],
    ["Susu Ibu Menyusui", "box"], ["Kompres Payudara (Hot & Cold)", "pcs"],
    // kehamilan
    ["Test Pack", "pcs"], ["Vitamin Ibu Hamil (Prenatal)", "box"], ["Asam Folat", "box"], ["Kalsium Ibu Hamil", "box"], ["Susu Ibu Hamil", "box"], ["Minyak / Krim Stretch Mark", "bottle"],
    ["Bantal Hamil", "pcs"], ["Celana Hamil", "pcs"], ["Daster Hamil", "pcs"], ["Stocking / Kaos Kaki Kompresi Hamil", "pcs"], ["Korset Hamil", "pcs"], ["Tensimeter", "pcs"],
    // persalinan & nifas
    ["Tas Persalinan (Hospital Bag)", "pcs"], ["Pembalut Nifas", "pack"], ["Underpad Maternity", "pack"], ["Celana Dalam Sekali Pakai", "pack"], ["Korset Pasca Melahirkan (Gurita)", "pcs"],
    ["Peri Bottle (Botol Semprot Kewanitaan)", "pcs"], ["Sabun Kewanitaan", "bottle"], ["Kassa Steril", "box"], ["Alkohol 70%", "bottle"], ["Vitamin Pasca Melahirkan", "box"],
  ]),
];

/** One entry per product name (a later duplicate replaces the earlier entry), so overlapping groups never list an item twice. */
export const CATALOG: CatalogItem[] = [...new Map(ALL.map((c) => [c.name.toLowerCase(), c])).values()];

export const CATALOG_CATEGORIES = [...new Set(CATALOG.map((c) => c.category))];
