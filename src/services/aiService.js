import api from "./api";

export const detectIngredients = (file) => {
  const form = new FormData();
  form.append("image", file);
  return api.post("/ai/detect", form, { headers: { "Content-Type": "multipart/form-data" } });
};