import { Archive, Armchair, Baby, Bath, Bed, Car, CookingPot, Shapes, UtensilsCrossed, WashingMachine, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Bedroom: Bed, "Living Room": Armchair, Kitchen: CookingPot, Bathroom: Bath, "Kids Room": Baby, "Dining Room": UtensilsCrossed,
  "Laundry Room": WashingMachine, "Storage Room": Archive, Garage: Car, Other: Shapes,
};

/** Icon for a room by its category/name (custom rooms fall back to a generic shape). */
export function roomIcon(name: string | null | undefined): LucideIcon {
  return (name && icons[name]) || Shapes;
}
