import api from "./api";

export const getRecipes = () => api.get("/recipes");
export const getUserRecipes = (userId) => api.get(`/recipes/user/${userId}`);
export const getRecipe = (id) => api.get(`/recipes/${id}`);
export const getRecipeDetails = (id) => api.get(`/recipes/${id}/details`);
export const createRecipe = (data) => api.post("/recipes", data);
export const updateRecipe = (id, data) => api.put(`/recipes/${id}`, data);
export const deleteRecipe = (id) => api.delete(`/recipes/${id}`);
export const getSuggestions = (userId) => api.get(`/recipes/suggestions?userId=${userId}`);
