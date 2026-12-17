import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getIngredients } from "../services/ingredientService";
import { getPantry, addToPantry, removeFromPantry } from "../services/pantryService";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

export default function Ingredients() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [pantry, setPantry] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [quantite, setQuantite] = useState(1);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const reloadPantry = async () => {
    const res = await getPantry(user.id);
    setPantry(res.data);
  };

  useEffect(() => {
    Promise.all([getIngredients(), getPantry(user.id)])
      .then(([c, p]) => { setCatalog(c.data); setPantry(p.data); })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [user.id]);

  const trimmed = query.trim().toLowerCase();

  const suggestions = useMemo(() => {
    if (trimmed.length < 2 || selected) return [];
    return catalog.filter((i) => i.nom.toLowerCase().includes(trimmed)).slice(0, 8);
  }, [trimmed, catalog, selected]);

  const choose = (ing) => { setSelected(ing); setQuery(ing.nom); setError(null); };

  const onAdd = async () => {
    setError(null);
    if (!selected) { setError("Choisis un ingrédient dans la liste de suggestions."); return; }
    if (!(Number(quantite) > 0)) { setError("La quantité doit être supérieure à 0."); return; }
    if (pantry.some((p) => p.ingredientId === selected.id)) {
      setError("Cet ingrédient est déjà dans ta liste.");
      return;
    }
    try {
      await addToPantry({ userId: user.id, ingredientId: selected.id, quantite: Number(quantite) });
      setSelected(null); setQuery(""); setQuantite(1);
      await reloadPantry();
    } catch (e) { setError(errorMessage(e)); }
  };

  const onRemove = async (id) => {
    setError(null);
    try {
      await removeFromPantry(id);
      await reloadPantry();
    } catch (e) { setError(errorMessage(e)); }
  };

  if (loading) return <div className="page">Chargement...</div>;

  const unknown = trimmed.length >= 2 && !selected && suggestions.length === 0;

  return (
    <div className="page">
      <div className="card">
        <h2>Mes ingrédients</h2>

        <label>Ajouter un ingrédient</label>
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSelected(null); }}
          placeholder="ex : tomate"
        />
        {suggestions.length > 0 && (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, border: "1px solid #ccc", borderRadius: 6, background: "white" }}>
            {suggestions.map((i) => (
              <li key={i.id} onClick={() => choose(i)} style={{ padding: "8px 10px", cursor: "pointer", borderBottom: "1px solid #eee" }}>
                {i.nom} <span style={{ color: "#777" }}>({i.categorie})</span>
              </li>
            ))}
          </ul>
        )}
        {unknown && <div className="hint">Ingrédient inconnu : il n'existe pas dans le catalogue.</div>}

        <label>Quantité{selected && selected.unite ? " (" + selected.unite + ")" : ""}</label>
        <input type="number" min="0" step="any" value={quantite} onChange={(e) => setQuantite(e.target.value)} />

        <button className="btn" type="button" onClick={onAdd}>Ajouter</button>
        <button className="btn" type="button" disabled style={{ marginLeft: 8 }} title="Bientôt disponible">
          Importer une photo
        </button>

        {error && <div className="error">{error}</div>}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2>Ma liste ({pantry.length})</h2>
        {pantry.length === 0 && <div className="hint">Ta liste est vide. Ajoute au moins un ingrédient.</div>}
        {pantry.map((p) => (
          <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #eee" }}>
            <span>{p.ingredientNom} : {p.quantite}</span>
            <button type="button" onClick={() => onRemove(p.id)}>Retirer</button>
          </div>
        ))}
        <button className="btn" type="button" disabled={pantry.length === 0} onClick={() => navigate("/top10")}>
          Valider la liste
        </button>
      </div>
    </div>
  );
}