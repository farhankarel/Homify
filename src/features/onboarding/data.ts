export const HOUSEHOLD_SIZES = [
  { n: 1, label: "1 Person", sub: "Solo living" }, { n: 2, label: "2 Person", sub: "Partner" },
  { n: 3, label: "3 People", sub: "Small household" }, { n: 4, label: "4 People", sub: "Family home" },
  { n: 5, label: "5 People", sub: "Busy household" }, { n: 6, label: "6+ People", sub: "Big Family" },
] as const;

export const AREAS = ["Bedroom", "Living Room", "Kitchen", "Bathroom", "Kids Room", "Dining Room", "Laundry Room", "Storage Room", "Garage", "Other"] as const;
export const DEFAULT_AREAS = ["Bedroom", "Living Room", "Kitchen", "Bathroom"];

export const NAME_SUGGESTIONS = ["Pratama Home", "Our Sweet Home", "Villa Hijau"];

export const FRIDGE_CATEGORIES = ["All", "Vegetables", "Fruits", "Meat & Poultry", "Seafood", "Dairy & Eggs", "Pantry"] as const;
export type FridgeCategory = Exclude<(typeof FRIDGE_CATEGORIES)[number], "All">;
export const FRIDGE_ITEMS: { name: string; cat: FridgeCategory }[] = [
  { name: "Chicken", cat: "Meat & Poultry" }, { name: "Eggs", cat: "Dairy & Eggs" }, { name: "Carrots", cat: "Vegetables" }, { name: "Milk", cat: "Dairy & Eggs" },
  { name: "Spinach", cat: "Vegetables" }, { name: "Tomatoes", cat: "Vegetables" }, { name: "Beef", cat: "Meat & Poultry" }, { name: "Salmon", cat: "Seafood" },
  { name: "Tofu", cat: "Pantry" }, { name: "Cheese", cat: "Dairy & Eggs" }, { name: "Onions", cat: "Vegetables" }, { name: "Garlic", cat: "Vegetables" },
  { name: "Apples", cat: "Fruits" }, { name: "Bananas", cat: "Fruits" }, { name: "Bawang Merah", cat: "Vegetables" }, { name: "Cabai", cat: "Vegetables" },
  { name: "Santan", cat: "Pantry" }, { name: "Tempe", cat: "Pantry" }, { name: "Bawang Putih", cat: "Vegetables" }, { name: "Jahe", cat: "Vegetables" },
  { name: "Kunyit", cat: "Vegetables" }, { name: "Lengkuas", cat: "Vegetables" }, { name: "Daun Salam", cat: "Vegetables" }, { name: "Kecap Manis", cat: "Pantry" },
  { name: "Minyak Goreng", cat: "Pantry" }, { name: "Beras", cat: "Pantry" }, { name: "Udang", cat: "Seafood" }, { name: "Cumi", cat: "Seafood" },
  { name: "Kentang", cat: "Vegetables" }, { name: "Brokoli", cat: "Vegetables" }, { name: "Kubis", cat: "Vegetables" }, { name: "Jamur", cat: "Vegetables" },
  { name: "Jeruk Nipis", cat: "Fruits" }, { name: "Tahu", cat: "Pantry" },
];

/** DEMO data standing in for OCR output (receipt scanning is not connected yet). */
export const DEMO_RECEIPT_ITEMS = [
  { id: "d1", name: "Beras Pandan Wangi", qty: "5 kg", price: "Rp 74.000" },
  { id: "d2", name: "Minyak Goreng Bimoli", qty: "2 L", price: "Rp 34.900" },
  { id: "d3", name: "Sunlight Jeruk Nipis", qty: "1 Pouch", price: "Rp 14.500" },
  { id: "d4", name: "Telur Ayam Negeri", qty: "1 Pack (10)", price: "Rp 28.500" },
];

export const GENDERS = ["Girl", "Boy", "Prefer not to say"];
export const SCHOOLS = ["Not in school", "Daycare", "Kindergarten", "Elementary", "Middle School", "High School"];
