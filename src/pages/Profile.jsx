import { useEffect, useState } from "react";
import { getUser, updateUser } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { REGIMES, parseAllergies } from "../utils/diet";
import { errorMessage } from "../utils/errors";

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
        setForm({ nom: u.nom, email: u.email, regime: u.regime || "OMNIVORE", allergies: (u.allergies || []).join(", ") });
      })
      .catch((err) => setError(errorMessage(err)));
  }, [user.id]);

  const onChange = (e) => { setSaved(false); setForm({ ...form, [e.target.name]: e.target.value }); };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await updateUser(user.id, {
        nom: form.nom.trim(),
        email: form.email.trim(),
        regime: form.regime,
        allergies: parseAllergies(form.allergies),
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
        <label>Régime alimentaire</label>
        <select name="regime" value={form.regime} onChange={onChange}>
          {REGIMES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <label>Allergies</label>
        <input name="allergies" value={form.allergies} onChange={onChange} placeholder="arachides, lait" />
        <div className="hint">Sépare les allergies par une virgule.</div>
        {error && <div className="error">{error}</div>}
        {saved && <div className="success">Profil enregistré.</div>}
        <button className="btn" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</button>
      </form>
    </div>
  );
}