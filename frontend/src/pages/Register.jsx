import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await register(form.username, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Kayit basarisiz");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container section auth-page">
      <h1>Kayit Ol</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Kullanici Adi
          <input
            value={form.username}
            onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
            required
            minLength={3}
          />
        </label>
        <label>
          E-posta
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            required
          />
        </label>
        <label>
          Parola
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            required
            minLength={6}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Kaydediliyor..." : "Kayit Ol"}
        </button>
      </form>
      <p className="muted">
        Hesabin var mi? <Link to="/login">Giris yap</Link>
      </p>
    </section>
  );
}

export default Register;
