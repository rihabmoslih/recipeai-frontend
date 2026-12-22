import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getFavorites, removeFavorite } from "../services/favoriteService";
import { getRecipe } from "../services/recipeService";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

export default function Favorites() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await getFavorites(user.id);
    const favs = res.data;
    const recipes = await Promise.all(
      favs.map((f) => {
        const rid = f.recipeId ?? (f.recipe && f.recipe.id);
        return getRecipe(rid).then((r) => r.data).catch(() => null);
      })
    );
    setItems(
      favs.map((f, i) => ({
        fav: f,
        recipeId: f.recipeId ?? (f.recipe && f.recipe.id),
        recipe: recipes[i],
      }))
    );
  };

  useEffect(() => {
    load()
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [user.id]);

  const onRemove = async (favId) => {
    setError(null);
    try {
      await removeFavorite(favId);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (loading) return <div className="page">Chargement...</div>;

  return (
    <div className="page">
      <div className="card">
        <h2>Mes favoris ({items.length})</h2>
        {error && <div className="error">{error}</div>}
        {!error && items.length === 0 && (
          <div className="hint">Aucun favori. Ouvre une recette du Top 10 et clique sur « Ajouter aux favoris ».</div>
        )}
        {items.map((it) => (
          <div
            key={it.fav.id}
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #eee" }}
          >
            <span
              style={{ cursor: "pointer", fontWeight: "bold" }}
              onClick={() => navigate("/recipes/" + it.recipeId)}
            >
              {it.recipe ? it.recipe.titre : "Recette " + it.recipeId}
              {it.recipe && it.recipe.duree ? (
                <span style={{ marginLeft: 8, color: "#777", fontWeight: "normal" }}>{it.recipe.duree} min</span>
              ) : null}
            </span>
            <button type="button" onClick={() => onRemove(it.fav.id)}>Retirer</button>
          </div>
        ))}
        <button className="btn" type="button" onClick={() => navigate("/top10")}>Retour au Top 10</button>
      </div>
    </div>
  );
}