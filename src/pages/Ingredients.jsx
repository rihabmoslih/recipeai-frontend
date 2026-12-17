import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getIngredients } from "../services/ingredientService";
import { getPantry, addToPantry, removeFromPantry } from "../services/pantryService";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

const quantiteParDefaut = (unite) => (unite === "g" || unite === "ml" ? 100 : 1);

const chipStyle = (etat) => ({
  display: "inline-block",
  margin: "4px 6px 4px 0",
  padding: "6px 12px",
  borderRadius: 16,
  fontSize: 14,
  cursor: etat === "dans" ? "not-allowed" : "pointer",
  border: etat === "choisi" ? "2px solid #1f7a4d" : "1px solid #ccc",
  background: etat === "choisi" ? "#e8f5ee" : etat === "dans" ? "#f0f0f0" : "white",
  color: etat === "dans" ? "#999" : "inherit",
});

export default function Ingredients() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [pantry, setPantry] = useState([]);
  const [filtre, setFiltre] = useState("");
  const [selection, setSelection] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const reloadPantry = async () => {
    const res = await getPantry(user.id);
    setPantry(res.data);
  };

  useEffect(() => {
    Promise.all([getIngredients(), getPantry(user.id)])
      .then(([c, p]) => {
        // on masque les ingredients de test (nom-123456...)
        setCatalog(c.data.filter((i) => !/-\d{6,}/.test(i.nom)));
        setPantry(p.data);
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [user.id]);

  const dansListe = useMemo(() => new Set(pantry.map((p) => p.ingredientId)), [pantry]);

  const groupes = useMemo(() => {
    const f = filtre.trim().toLowerCase();
    const liste = catalog.filter((i) => !f || i.nom.toLowerCase().includes(f));
    const parCategorie = {};
    liste.forEach((i) => {
      const c = i.categorie || "Autre";
      (parCategorie[c] = parCategorie[c] || []).push(i);
    });
    return Object.keys(parCategorie)
      .sort((a, b) => a.localeCompare(b))
      .map((c) => ({ categorie: c, items: parCategorie[c].sort((a, b) => a.nom.localeCompare(b.nom)) }));
  }, [catalog, filtre]);

  const toggle = (ing) => {
    if (dansListe.has(ing.id)) return;
    setError(null);
    setSelection((s) => {
      const copie = { ...s };
      if (copie[ing.id]) delete copie[ing.id];
      else copie[ing.id] = { ing, quantite: quantiteParDefaut(ing.unite) };
      return copie;
    });
  };

  const setQuantite = (id, valeur) =>
    setSelection((s) => ({ ...s, [id]: { ...s[id], quantite: valeur } }));

  const choisis = Object.values(selection);

  const onAdd = async () => {
    setError(null);
    if (choisis.length === 0) { setError("Choisis au moins un ingrédient dans la liste."); return; }
    if (choisis.some((c) => !(Number(c.quantite) > 0))) {
      setError("Chaque quantité doit être supérieure à 0.");
      return;
    }
    setAdding(true);
    try {
      for (const c of choisis) {
        await addToPantry({ userId: user.id, ingredientId: c.ing.id, quantite: Number(c.quantite) });
      }
      setSelection({});
      await reloadPantry();
    } catch (e) {
      setError(errorMessage(e));
      await reloadPantry().catch(() => {});
    } finally {
      setAdding(false);
    }
  };

  const onRemove = async (id) => {
    setError(null);
    try {
      await removeFromPantry(id);
      await reloadPantry();
    } catch (e) { setError(errorMessage(e)); }
  };

  if (loading) return <div className="page">Chargement...</div>;

  return (
    <div className="page">
      <div className="card">
        <h2>Choisir mes ingrédients</h2>
        <input
          value={filtre}
          onChange={(e) => setFiltre(e.target.value)}
          placeholder="Rechercher dans la liste (ex : poulet)"
        />

        {groupes.length === 0 && <div className="hint">Aucun ingrédient trouvé.</div>}
        {groupes.map((g) => (
          <div key={g.categorie} style={{ marginTop: 12 }}>
            <strong>{g.categorie}</strong>
            <div>
              {g.items.map((i) => {
                const etat = dansListe.has(i.id) ? "dans" : selection[i.id] ? "choisi" : "libre";
                return (
                  <span
                    key={i.id}
                    role="button"
                    title={etat === "dans" ? "Déjà dans ta liste" : "Cliquer pour choisir"}
                    onClick={() => toggle(i)}
                    style={chipStyle(etat)}
                  >
                    {etat === "dans" ? "✓ " : etat === "choisi" ? "● " : ""}{i.nom}
                  </span>
                );
              })}
            </div>
          </div>
        ))}

        {choisis.length > 0 && (
          <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px solid #eee" }}>
            <strong>Ma sélection ({choisis.length})</strong>
            {choisis.map((c) => (
              <div key={c.ing.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}>
                <span style={{ flex: 1 }}>{c.ing.nom}</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={c.quantite}
                  onChange={(e) => setQuantite(c.ing.id, e.target.value)}
                  style={{ width: 90 }}
                />
                <span style={{ width: 40, color: "#777" }}>{c.ing.unite || ""}</span>
                <button type="button" onClick={() => toggle(c.ing)}>Retirer</button>
              </div>
            ))}
          </div>
        )}

        <button className="btn" type="button" onClick={onAdd} disabled={adding || choisis.length === 0}>
          {adding ? "Ajout..." : "Ajouter la sélection" + (choisis.length ? " (" + choisis.length + ")" : "")}
        </button>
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