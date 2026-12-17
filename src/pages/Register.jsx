import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createUser } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { REGIMES, parseAllergies } from "../utils/diet";
import { errorMessage } from "../utils/errors";

export default function Register() {
  const [form, setForm] = useState({ nom: "", email: "", motDePasse: "", regime: "OMNIVORE", allergies: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (form.motDePasse.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    setLoading(true);
    try {
      const res = await createUser({
        nom: form.nom.trim(),
        email: form.email.trim(),
        motDePasse: form.motDePasse,
        regime: form.regime,
        allergies: parseAllergies(form.allergies),
      });
      login(res.data, null);
      navigate("/ingredients");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <form className="card" onSubmit={onSubmit}>
        <h2>Créer un compte</h2>
        <label>Nom</label>
        <input name="nom" value={form.nom} onChange={onChange} required />
        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={onChange} required />
        <label>Mot de passe</label>
        <input name="motDePasse" type="password" value={form.motDePasse} onChange={onChange} required />
        <label>Régime alimentaire</label>
        <select name="regime" value={form.regime} onChange={onChange}>
          {REGIMES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <label>Allergies</label>
        <input name="allergies" value={form.allergies} onChange={onChange} placeholder="arachides, lait" />
        <div className="hint">Sépare les allergies par une virgule (facultatif).</div>
        {error && <div className="error">{error}</div>}
        <button className="btn" disabled={loading}>{loading ? "Création..." : "Créer mon compte"}</button>
        <p>Déjà un compte ? <Link to="/login">Se connecter</Link></p>
      </form>
    </div>
  );
}