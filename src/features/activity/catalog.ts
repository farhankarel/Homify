/**
 * Ready-made activities the user picks (like the Inventory catalog) instead of typing them. Each one brings a schedule,
 * the Inventory items it needs (linked on add; missing ones are created with stock 0) and a `topic` that connects it to
 * the matching Explore articles (table `explore_articles`). `area` is a room category (onboarding AREAS).
 */
export type ActivityPackage = { key: string; area: string; title: string; rule: string | null; time: string; stars: number; inventory: string[]; topic: string };

const d = "FREQ=DAILY", w = "FREQ=WEEKLY", m = "FREQ=MONTHLY", mwf = "FREQ=WEEKLY;BYDAY=MO,WE,FR";
const p = (key: string, area: string, title: string, rule: string | null, time: string, stars: number, topic: string, inventory: string[] = []): ActivityPackage => ({ key, area, title, rule, time, stars, inventory, topic });

export const PACKAGES: ActivityPackage[] = [
  p("k-cuci-piring", "Kitchen", "Cuci piring setelah makan", d, "19:30", 1, "cuci-piring", ["Sunlight Sabun Cuci Piring", "Spons Cuci Piring", "Kain Lap Dapur", "Sarung Tangan Karet"]),
  p("k-meja-kompor", "Kitchen", "Bersihkan meja dapur & kompor", d, "20:00", 1, "dapur-harian", ["Sunlight Sabun Cuci Piring", "Kain Lap Dapur", "Tisu Dapur"]),
  p("k-sampah", "Kitchen", "Buang sampah dapur", d, "08:00", 1, "dapur-harian", ["Kantong Sampah"]),
  p("k-kulkas", "Kitchen", "Bersihkan & rapikan kulkas", w, "09:00", 2, "kulkas", ["Kain Lap Dapur", "Tisu Dapur", "Kantong Sampah"]),
  p("k-lantai", "Kitchen", "Pel lantai dapur", mwf, "08:00", 2, "lantai", ["Sapu", "Pel / Kain Pel", "Super Pel Pembersih Lantai"]),
  p("k-lemari", "Kitchen", "Rapikan lemari dapur", m, "09:00", 3, "dapur-harian", ["Kain Lap Dapur"]),
  p("b-rapikan", "Bedroom", "Rapikan tempat tidur", d, "07:00", 1, "tempat-tidur"),
  p("b-sprei", "Bedroom", "Ganti sprei", w, "09:00", 2, "tempat-tidur", ["Rinso Deterjen Bubuk", "Pewangi Pakaian"]),
  p("b-lantai", "Bedroom", "Sapu & pel kamar tidur", mwf, "08:00", 2, "lantai", ["Sapu", "Pel / Kain Pel", "Super Pel Pembersih Lantai"]),
  p("b-lemari", "Bedroom", "Rapikan lemari pakaian", w, "10:00", 2, "lemari-pakaian", ["Pengharum Lemari / Kapur Barus"]),
  p("m-wastafel", "Bathroom", "Bersihkan wastafel", d, "07:30", 1, "kamar-mandi", ["Porstex / Vixal Pembersih Kamar Mandi", "Sarung Tangan Karet"]),
  p("m-toilet", "Bathroom", "Sikat toilet", mwf, "08:00", 2, "kamar-mandi", ["Porstex / Vixal Pembersih Kamar Mandi", "Bayclin Pemutih", "Sarung Tangan Karet", "Tisu Toilet"]),
  p("m-shower", "Bathroom", "Bersihkan area shower", w, "09:00", 2, "kamar-mandi", ["Porstex / Vixal Pembersih Kamar Mandi", "Sikat Lantai"]),
  p("m-stok", "Bathroom", "Cek perlengkapan mandi", m, "09:00", 2, "perlengkapan-mandi", ["Sabun Mandi Cair", "Sampo", "Pasta Gigi", "Sikat Gigi", "Tisu Toilet"]),
  p("l-lantai", "Living Room", "Sapu & pel ruang tamu", mwf, "08:30", 2, "lantai", ["Sapu", "Pel / Kain Pel", "Super Pel Pembersih Lantai"]),
  p("l-debu", "Living Room", "Lap debu furnitur", w, "09:00", 2, "ruang-tamu", ["Kain Lap Dapur", "Pembersih Kaca"]),
  p("l-rapi", "Living Room", "Rapikan ruang tamu", d, "20:00", 1, "ruang-tamu"),
  p("c-cuci", "Laundry Room", "Cuci pakaian", w, "08:00", 2, "laundry", ["Rinso Deterjen Bubuk", "So Klin Cair", "Molto Pelembut Pakaian"]),
  p("c-lipat", "Laundry Room", "Lipat & simpan cucian", w, "16:00", 2, "laundry", ["Pewangi Pakaian"]),
  p("d-meja", "Dining Room", "Lap meja makan", d, "19:45", 1, "makan-keluarga", ["Kain Lap Dapur", "Tisu Dapur"]),
  p("d-sapu", "Dining Room", "Sapu bawah meja makan", d, "20:00", 1, "makan-keluarga", ["Sapu"]),
  p("a-mainan", "Kids Room", "Rapikan mainan", d, "18:30", 1, "kamar-anak"),
  p("a-sprei", "Kids Room", "Ganti sprei kamar anak", w, "09:00", 2, "tempat-tidur", ["Pewangi Pakaian"]),
  p("a-lantai", "Kids Room", "Pel lantai kamar anak", w, "08:30", 2, "lantai", ["Wipol Karbol Pembersih Lantai", "Pel / Kain Pel"]),
  p("a-bayi", "Kids Room", "Cuci pakaian & botol bayi", d, "09:00", 2, "bayi-rutin", ["Deterjen Pakaian Bayi", "Botol Susu", "Sabun Bayi"]),
  p("g-sapu", "Garage", "Sapu garasi", w, "09:00", 2, "lantai", ["Sapu", "Kantong Sampah"]),
  p("g-sampah", "Garage", "Pilah sampah & daur ulang", w, "10:00", 3, "sampah", ["Kantong Sampah"]),
  p("s-rapi", "Storage Room", "Rapikan gudang", m, "10:00", 3, "gudang", ["Kantong Sampah"]),
  p("l-jendela", "Living Room", "Lap jendela & kaca", m, "09:00", 2, "jendela-kaca", ["Pembersih Kaca", "Kain Lap Dapur"]),
  p("l-ac", "Living Room", "Bersihkan filter AC & kipas", m, "09:00", 3, "ac-kipas", ["Kain Lap Dapur"]),
  p("b-ac", "Bedroom", "Bersihkan filter AC & kipas kamar", m, "09:00", 3, "ac-kipas", ["Kain Lap Dapur"]),
  p("b-kasur", "Bedroom", "Jemur kasur & bantal", m, "09:00", 2, "tempat-tidur"),
  p("m-handuk", "Bathroom", "Ganti handuk & keset", w, "08:00", 1, "kamar-mandi", ["Rinso Deterjen Bubuk"]),
  p("c-setrika", "Laundry Room", "Setrika pakaian", w, "15:00", 2, "laundry"),
  p("k-mealprep", "Kitchen", "Rencana & persiapan masak mingguan", w, "16:00", 3, "meal-prep", ["Kantong Sampah"]),
  p("k-hama", "Kitchen", "Cek & cegah hama dapur", m, "09:00", 2, "hama", ["Baygon Semprot Anti Nyamuk"]),
  p("a-belajar", "Kids Room", "Waktu belajar & membaca anak", d, "16:00", 2, "belajar-anak"),
  p("a-aman", "Kids Room", "Cek keamanan kamar anak", m, "09:00", 2, "keamanan-anak"),
  p("s-musiman", "Storage Room", "Cek barang musiman", m, "10:00", 2, "gudang", ["Kantong Sampah"]),
  p("g-perkakas", "Garage", "Rapikan perkakas", m, "10:00", 2, "gudang"),
  p("o-tanaman", "Other", "Siram tanaman", d, "07:00", 1, "tanaman"),
  p("o-hewan", "Other", "Beri makan & bersihkan area hewan", d, "07:30", 1, "hewan", ["Kantong Sampah"]),
  p("o-p3k", "Other", "Cek kotak P3K", m, "10:00", 2, "p3k", ["Hand Sanitizer"]),
  p("o-listrik", "Other", "Cek tagihan & hemat listrik", m, "10:00", 2, "hemat-listrik"),
  p("o-belanja", "Other", "Belanja bulanan", m, "10:00", 3, "hemat-belanja"),
];

export const packageByKey = (key: string | null) => (key ? PACKAGES.find((x) => x.key === key) ?? null : null);
