import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSuggestions } from "../services/recipeService";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

export default function Top10() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSuggestions(user.id)
      .then((res) => setRecipes(res.data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [user.id]);

  if (loading) return <div className="page">Recherche des recettes...</div>;

  return (
    <div className="page">
      <div className="card">
        <h2>Top 10 des recettes</h2>
        {error && <div className="error">{error}</div>}
        {!error && recipes.length === 0 && (
          <div className="hint">
            Aucune recette compatible à 80 % ou plus. Ajoute des ingrédients à ta liste.
          </div>
        )}
        {recipes.map((r, i) => (
          <div
            key={r.id}
            onClick={() => navigate("/recipes/" + r.id)}
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #eee", cursor: "pointer" }}
          >
            <span>
              <strong>{i + 1}. {r.titre || r.nom}</strong>
              {r.generee && <span style={{ marginLeft: 8, color: "#1f7a4d" }}>Générée</span>}
            </span>
            <span style={{ fontWeight: "bold", color: "#1f7a4d" }}>
              {Math.round(r.score)} %
            </span>
          </div>
        ))}
        <button className="btn" type="button" onClick={() => navigate("/ingredients")}>
          Modifier ma liste
        </button>
      </div>
    </div>
  );
}