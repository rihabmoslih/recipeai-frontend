import api from "./api";

export const getIngredients = () => api.get("/ingredients");
export const getIngredient = (id) => api.get(`/ingredients/${id}`);
export const createIngredient = (data) => api.post("/ingredients", data);