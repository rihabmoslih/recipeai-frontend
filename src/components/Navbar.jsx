import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const linkStyle = { color: "white", textDecoration: "none" };

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={{ display: "flex", gap: 16, alignItems: "center", padding: "12px 24px", background: "#1F6F4A", color: "white" }}>
      <strong>RECIPE AI</strong>
      {user ? (
        <>
          <Link style={linkStyle} to="/ingredients">Ingrédients</Link>
          <Link style={linkStyle} to="/top10">Top 10</Link>
          <Link style={linkStyle} to="/favorites">Favoris</Link>
          <Link style={linkStyle} to="/profile">Profil</Link>
          <button onClick={handleLogout} style={{ marginLeft: "auto" }}>Déconnexion</button>
        </>
      ) : (
        <>
          <Link style={linkStyle} to="/login">Connexion</Link>
          <Link style={linkStyle} to="/register">Inscription</Link>
        </>
      )}
    </nav>
  );
}