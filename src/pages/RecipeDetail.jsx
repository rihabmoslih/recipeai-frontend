import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRecipeDetails } from "../services/recipeService";
import { getPantry } from "../services/pantryService";
import { getFavorites, addFavorite, removeFavorite } from "../services/favoriteService";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

export default function RecipeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [pantryIds, setPantryIds] = useState(new Set());
  const [favorite, setFavorite] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const findFavorite = (list) =>
    list.find((f) => String(f.recipeId ?? (f.recipe && f.recipe.id)) === String(id)) || null;

  useEffect(() => {
    setLoading(true);
    Promise.all([getRecipeDetails(id), getPantry(user.id), getFavorites(user.id)])
      .then(([r, p, f]) => {
        setRecipe(r.data);
        setPantryIds(new Set(p.data.map((x) => x.ingredientId)));
        setFavorite(findFavorite(f.data));
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [id, user.id]);

  const toggleFavorite = async () => {
    setError(null);
    setBusy(true);
    try {
      if (favorite) {
        await removeFavorite(favorite.id);
        setFavorite(null);
      } else {
        await addFavorite({ userId: user.id, recipeId: Number(id) });
        const f = await getFavorites(user.id);
        setFavorite(findFavorite(f.data));
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="page">Chargement...</div>;
  if (!recipe) return <div className="page">{error ? <div className="error">{error}</div> : "Recette introuvable."}</div>;

  const ingredients = recipe.ingredients || [];
  const manquants = ingredients.filter((i) => !pantryIds.has(i.ingredientId));
  const steps = [...(recipe.steps || [])].sort((a, b) => a.ordre - b.ordre);

  return (
    <div className="page">
      <div className="card">
        <button type="button" onClick={() => navigate("/top10")}>← Retour au Top 10</button>
        <h2 style={{ marginTop: 12 }}>{recipe.titre}</h2>
        {recipe.description && <p>{recipe.description}</p>}
        {recipe.duree ? <div className="hint">Durée : {recipe.duree} min</div> : null}

        <button className="btn" type="button" onClick={toggleFavorite} disabled={busy}>
          {favorite ? "★ Retirer des favoris" : "☆ Ajouter aux favoris"}
        </button>
        {error && <div className="error">{error}</div>}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2>Ingrédients</h2>
        {ingredients.map((i) => {
          const possede = pantryIds.has(i.ingredientId);
          return (
            <div
              key={i.ingredientId}
              style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #eee" }}
            >
              <span>{i.nom} : {i.quantite} {i.unite || ""}</span>
              <span style={{ color: possede ? "#1f7a4d" : "#b45309", fontWeight: "bold" }}>
                {possede ? "✓ Tu l'as" : "À acheter"}
              </span>
            </div>
          );
        })}
        {manquants.length > 0 ? (
          <div className="hint" style={{ marginTop: 8 }}>
            À acheter : {manquants.map((m) => m.nom).join(", ")}
          </div>
        ) : (
          <div className="hint" style={{ marginTop: 8 }}>Tu as tous les ingrédients.</div>
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2>Préparation</h2>
        {steps.length === 0 && <div className="hint">Aucune étape renseignée.</div>}
        {steps.map((s) => (
          <div key={s.ordre} style={{ padding: "8px 0" }}>
            <strong>{s.ordre}.</strong> {s.instruction}
          </div>
        ))}
      </div>
    </div>
  );
}