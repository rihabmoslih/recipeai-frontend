import api from "./api";

export const getFavorites = (userId) => api.get(`/favorites/user/${userId}`);
export const addFavorite = (data) => api.post("/favorites", data);
export const removeFavorite = (id) => api.delete(`/favorites/${id}`);