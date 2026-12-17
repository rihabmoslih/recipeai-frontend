import { useEffect, useState } from "react";
import { getUser, updateUser } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { REGIMES, ALLERGENES, parseAllergies } from "../utils/diet";
import { errorMessage } from "../utils/errors";

const box = (actif) => ({
  display: "inline-block",
  margin: "4px 8px 4px 0",
  padding: "8px 12px",
  border: actif ? "2px solid #1f7a4d" : "1px solid #ccc",
  borderRadius: 8,
  background: actif ? "#e8f5ee" : "white",
  cursor: "pointer",
});

const norm = (a) => a.toLowerCase().trim().replace(/s$/, "");

export default function Profile() {
  const { user, login } = useAuth();
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getUser(user.id)
      .then((res) => {
        const u = res.data;
        const known = ALLERGENES.map((a) => a.value);
        const list = u.allergies || [];
        setForm({
          nom: u.nom,
          email: u.email,
          regime: (u.regime || "OMNIVORE").toUpperCase(),
          allergies: [...new Set(list.map(norm).filter((a) => known.includes(a)))],
          autres: list.filter((a) => !known.includes(norm(a))).join(", "),
        });
      })
      .catch((err) => setError(errorMessage(err)));
  }, [user.id]);

  const onChange = (e) => { setSaved(false); setForm({ ...form, [e.target.name]: e.target.value }); };

  const toggleAllergie = (value) => {
    setSaved(false);
    setForm((f) => ({
      ...f,
      allergies: f.allergies.includes(value) ? f.allergies.filter((a) => a !== value) : [...f.allergies, value],
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await updateUser(user.id, {
        nom: form.nom.trim(),
        email: form.email.trim(),
        regime: form.regime,
        allergies: [...form.allergies, ...parseAllergies(form.autres)],
      });
      login(res.data, null);
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="page">{error ? <div className="error">{error}</div> : "Chargement..."}</div>;

  return (
    <div className="page">
      <form className="card" onSubmit={onSubmit}>
        <h2>Mon profil alimentaire</h2>

        <label>Nom</label>
        <input name="nom" value={form.nom} onChange={onChange} required />
        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={onChange} required />

        <label>Mon régime alimentaire</label>
        <div>
          {REGIMES.map((r) => (
            <label key={r.value} style={box(form.regime === r.value)}>
              <input
                type="radio"
                name="regime"
                value={r.value}
                checked={form.regime === r.value}
                onChange={onChange}
                style={{ marginRight: 6 }}
              />
              {r.label}
            </label>
          ))}
        </div>

        <label>Mes allergies (coche tout ce qui te concerne)</label>
        <div>
          {ALLERGENES.map((a) => (
            <label key={a.value} style={box(form.allergies.includes(a.value))}>
              <input
                type="checkbox"
                checked={form.allergies.includes(a.value)}
                onChange={() => toggleAllergie(a.value)}
                style={{ marginRight: 6 }}
              />
              {a.label}
            </label>
          ))}
        </div>

        <label>Autres allergies</label>
        <input name="autres" value={form.autres} onChange={onChange} placeholder="ex : sésame, moutarde" />
        <div className="hint">Sépare-les par une virgule. Les recettes qui les contiennent seront exclues du Top 10.</div>

        {error && <div className="error">{error}</div>}
        {saved && <div className="success">Profil enregistré.</div>}
        <button className="btn" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</button>
      </form>
    </div>
  );
}