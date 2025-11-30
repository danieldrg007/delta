import { Link } from "react-router-dom";
import "../styles/PublicHeader.css";
export default function PublicHeader() {
  return (
    <nav className="public-header">
      <div className="brand">
        <Link to="/">Inicio</Link>
      </div>
      <div className="nav-links">
        <Link to="/login">Ingresar</Link>
        <span className="sep">|</span>
        <Link to="/register">Crear cuenta</Link>
      </div>
    </nav>
  );
}
