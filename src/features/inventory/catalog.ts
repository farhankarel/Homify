/**
 * Starter catalog of products typically found in an Indonesian household / grocery store (warung, minimarket, pasar),
 * so people can pick items instead of typing them. Brand names are generic shopping-list labels; users can still add their own items.
 * `area` is a room category (see onboarding AREAS) used to pre-tag the item with the household's matching room.
 */
export type CatalogItem = { name: string; unit: string; location: string; area: string; category: string };
type Row = readonly [name: string, unit: string, location?: string];

const group = (category: string, area: string, location: string, rows: Row[]): CatalogItem[] =>
  rows.map(([name, unit, loc]) => ({ name, unit, location: loc ?? location, area, category }));

export const CATALOG: CatalogItem[] = [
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
];

export const CATALOG_CATEGORIES = [...new Set(CATALOG.map((c) => c.category))];
