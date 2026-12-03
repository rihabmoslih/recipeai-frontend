import api from "./api";

export const getPantry = (userId) => api.get(`/pantry/user/${userId}`);
export const addToPantry = (data) => api.post("/pantry", data);
export const updatePantryItem = (id, data) => api.put(`/pantry/${id}`, data);
export const removeFromPantry = (id) => api.delete(`/pantry/${id}`);