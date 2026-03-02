import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user, refreshMe } = useAuth();
  const [posts, setPosts] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [postStats, setPostStats] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [profile, setProfile] = useState({ username: "", bio: "" });
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    const res = await api.get("/auth/me/posts");
    setPosts(res.data.posts);
  };

  const fetchBookmarks = async () => {
    const res = await api.get("/auth/me/bookmarks");
    setBookmarks(res.data.bookmarks);
  };

  const fetchStats = async () => {
    const mine = await api.get("/auth/me/posts");
    const stats = await Promise.all(
      mine.data.posts.map((post) =>
        api
          .get(`/posts/${post._id}/stats`)
          .then((res) => res.data.stats)
          .catch(() => null)
      )
    );
    setPostStats(stats.filter(Boolean));
  };

  const fetchCategories = async () => {
    const res = await api.get("/categories");
    setCategories(res.data.categories);
  };

  useEffect(() => {
    if (!user) return;
    setProfile({ username: user.username || "", bio: user.bio || "" });
    fetchPosts().catch(() => setError("Yazilar yuklenemedi"));
    fetchCategories().catch(() => null);
    fetchBookmarks().catch(() => null);
    fetchStats().catch(() => null);
  }, [user]);

  const updateProfile = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api.put("/auth/me/profile", profile);
      await refreshMe();
    } catch (err) {
      setError(err.response?.data?.message || "Profil guncellenemedi");
    }
  };

  const removePost = async (id) => {
    await api.delete(`/posts/${id}`);
    fetchPosts();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/posts/${id}/status`, { status });
    fetchPosts();
  };

  const addCategory = async (event) => {
    event.preventDefault();
    if (!newCategory) return;
    await api.post("/categories", { name: newCategory });
    setNewCategory("");
    fetchCategories();
  };

  const deleteCategory = async (id) => {
    await api.delete(`/categories/${id}`);
    fetchCategories();
  };

  return (
    <section className="container section">
      <h1>Kullanici Paneli</h1>
      {error && <p className="error">{error}</p>}

      <div className="dashboard-grid">
        <div className="card">
          <h2>Profil</h2>
          <form onSubmit={updateProfile} className="form">
            <label>
              Kullanici Adi
              <input
                value={profile.username}
                onChange={(e) => setProfile((prev) => ({ ...prev, username: e.target.value }))}
              />
            </label>
            <label>
              Bio
              <input value={profile.bio} onChange={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))} />
            </label>
            <button className="btn" type="submit">
              Profili Kaydet
            </button>
          </form>
        </div>

        <div className="card">
          <h2>Yazilarim</h2>
          <div className="list">
            {posts.map((post) => (
              <div key={post._id} className="list-row">
                <div>
                  <strong>{post.title}</strong>
                  <p className="muted">Durum: {post.status}</p>
                </div>
                <div className="row-actions">
                  <Link to={`/edit/${post._id}`} className="btn btn-sm">
                    Duzenle
                  </Link>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => removePost(post._id)}>
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>Favorilerim</h2>
          {bookmarks.length === 0 && <p className="muted">Henuz favori yazi yok.</p>}
          <div className="list">
            {bookmarks.map((post) => (
              <div key={post._id} className="list-row">
                <div>
                  <strong>{post.title}</strong>
                  <p className="muted">{post.category?.name}</p>
                </div>
                <Link to={`/posts/${post.slug}`} className="btn btn-sm">
                  Ac
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>Okunma Istatistikleri</h2>
          {postStats.length === 0 && <p className="muted">Istatistik verisi bulunamadi.</p>}
          <div className="list">
            {postStats.map((item) => (
              <div key={item.postId} className="list-row">
                <div>
                  <strong>{item.title}</strong>
                  <p className="muted">
                    {item.viewCount} okunma - {item.likeCount} begeni
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {user?.role === "admin" && (
          <div className="card">
            <h2>Admin Islemleri</h2>
            <form onSubmit={addCategory} className="row-form">
              <input
                placeholder="Yeni kategori"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button className="btn btn-sm" type="submit">
                Ekle
              </button>
            </form>

            <h3>Kategoriler</h3>
            <div className="list">
              {categories.map((category) => (
                <div key={category._id} className="list-row">
                  <span>{category.name}</span>
                  <button className="btn btn-sm btn-outline" type="button" onClick={() => deleteCategory(category._id)}>
                    Sil
                  </button>
                </div>
              ))}
            </div>

            <h3>Moderasyon</h3>
            <div className="list">
              {posts.map((post) => (
                <div key={post._id} className="list-row">
                  <span>{post.title}</span>
                  <div className="row-actions">
                    <button className="btn btn-sm" type="button" onClick={() => updateStatus(post._id, "approved")}>
                      Onayla
                    </button>
                    <button
                      className="btn btn-sm btn-outline"
                      type="button"
                      onClick={() => updateStatus(post._id, "suspended")}
                    >
                      Askıya Al
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Dashboard;
