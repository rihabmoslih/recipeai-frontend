export const REGIMES = [
  { value: "OMNIVORE", label: "Omnivore" },
  { value: "VEGETARIEN", label: "Végétarien" },
  { value: "VEGAN", label: "Végan" },
  { value: "SANS_GLUTEN", label: "Sans gluten" },
  { value: "HALAL", label: "Halal" },
];

export function parseAllergies(text) {
  return text.split(",").map((a) => a.trim()).filter(Boolean);
}