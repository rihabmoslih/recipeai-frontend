export const REGIMES = [
  { value: "OMNIVORE", label: "Omnivore" },
  { value: "VEGETARIEN", label: "Végétarien" },
  { value: "VEGAN", label: "Végan" },
  { value: "SANS_GLUTEN", label: "Sans gluten" },
  { value: "HALAL", label: "Halal" },
];

// value = ce que comprend le filtre du backend (nom ou categorie de l'ingredient)
export const ALLERGENES = [
  { value: "gluten", label: "Gluten" },
  { value: "lactose", label: "Lactose / produits laitiers" },
  { value: "oeuf", label: "Oeufs" },
  { value: "arachide", label: "Arachides" },
  { value: "poisson", label: "Poisson" },
  { value: "fruits de mer", label: "Fruits de mer" },
  { value: "soja", label: "Soja" },
  { value: "noix", label: "Fruits à coque" },
];

export function parseAllergies(text) {
  return text.split(",").map((a) => a.trim()).filter(Boolean);
}