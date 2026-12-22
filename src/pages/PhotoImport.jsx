import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { detectIngredients } from "../services/aiService";
import { getIngredients } from "../services/ingredientService";
import { addToPantry } from "../services/pantryService";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export default function PhotoImport() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onFile = async (e) => {
    const file = e.target.files[0];
    setError(null);
    setItems([]);
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) { setError("Choisis une image JPEG ou PNG."); return; }
    if (file.size > 10 * 1024 * 1024) { setError("Image trop lourde (10 Mo maximum)."); return; }
    setLoading(true);
    try {
      const [det, cat] = await Promise.all([detectIngredients(file), getIngredients()]);
      const mapped = det.data
        .filter((d) => d.statut !== "REJETE")
        .map((d) => {
          const match = cat.data.find((c) => norm(c.nom) === norm(d.nom) || norm(c.nom).startsWith(norm(d.nom)));
          return { ...d, match, checked: !!match && d.statut === "CONFIRME" };
        });
      setItems(mapped);
      if (mapped.length === 0) setError("Aucun ingrédient reconnu. Essaie une autre photo ou saisis-les à la main.");
    } catch (err) {
      setError(errorMessage(err) + " Tu peux saisir tes ingrédients à la main.");
    } finally {
      setLoading(false);
    }
  };

  const toggle = (i) => setItems(items.map((it, k) => (k === i ? { ...it, checked: !it.checked } : it)));

  const validate = async () => {
    try {
      for (const it of items.filter((x) => x.checked && x.match)) {
        await addToPantry({ userId: user.id, ingredientId: it.match.id, quantite: 1 });
      }
      navigate("/ingredients");
    } catch (err) { setError(errorMessage(err)); }
  };

  return (
    <div className="page">
      <div className="card">
        <h2>Importer une photo</h2>
        <input type="file" accept="image/jpeg,image/png" onChange={onFile} />
        {loading && <div className="hint">Analyse de la photo...</div>}
        {error && <div className="error">{error}</div>}
        {items.map((it, i) => (
          <div key={i} style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
            <label>
              <input type="checkbox" checked={it.checked} disabled={!it.match} onChange={() => toggle(i)} />
              {" "}{it.nom} ({Math.round(it.confiance * 100)} %)
              {it.statut === "A_CONFIRMER" && " : à confirmer"}
              {!it.match && " : absent du catalogue"}
            </label>
          </div>
        ))}
        {items.length > 0 && <button className="btn" type="button" onClick={validate}>Ajouter à ma liste</button>}
      </div>
    </div>
  );
}