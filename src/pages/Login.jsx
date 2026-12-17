import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getUsers } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";

// Version provisoire : le backend n'a pas encore d'endpoint de connexion (JWT).
// On retrouve l'utilisateur par son email ; le mot de passe n'est pas vérifié.
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await getUsers();
      const found = res.data.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) {
        setError("Aucun compte avec cet email.");
        return;
      }
      login(found, null);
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
        <h2>Connexion</h2>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Mot de passe</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="hint">La vérification du mot de passe sera activée avec l'authentification JWT.</div>
        {error && <div className="error">{error}</div>}
        <button className="btn" disabled={loading}>{loading ? "Connexion..." : "Se connecter"}</button>
        <p>Pas de compte ? <Link to="/register">Créer un compte</Link></p>
      </form>
    </div>
  );
}