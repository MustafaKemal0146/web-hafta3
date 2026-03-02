import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Giris basarisiz");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container section auth-page">
      <h1>Giris Yap</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          E-posta
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Parola
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Giris yapiliyor..." : "Giris Yap"}
        </button>
      </form>
      <p className="muted">
        Hesabin yok mu? <Link to="/register">Kayit ol</Link>
      </p>
    </section>
  );
}

export default Login;
