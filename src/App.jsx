import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Ingredients from "./pages/Ingredients";
import PhotoImport from "./pages/PhotoImport";
import Top10 from "./pages/Top10";
import RecipeDetail from "./pages/RecipeDetail";
import Favorites from "./pages/Favorites";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/ingredients" element={<PrivateRoute><Ingredients /></PrivateRoute>} />
          <Route path="/photo" element={<PrivateRoute><PhotoImport /></PrivateRoute>} />
          <Route path="/top10" element={<PrivateRoute><Top10 /></PrivateRoute>} />
          <Route path="/recipes/:id" element={<PrivateRoute><RecipeDetail /></PrivateRoute>} />
          <Route path="/favorites" element={<PrivateRoute><Favorites /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/ingredients" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}