import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import api from "../api";

function Home() {
  const [searchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    category: "",
    q: searchParams.get("q") || "",
    sort: "newest",
    page: 1,
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data.categories)).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const nextQ = searchParams.get("q") || "";
    setFilters((prev) => (prev.q === nextQ ? prev : { ...prev, q: nextQ, page: 1 }));
  }, [searchParams]);

  const queryParams = useMemo(() => {
    const params = {
      sort: filters.sort,
      page: filters.page,
      limit: 9,
    };
    if (filters.category) params.category = filters.category;
    if (filters.q.trim()) params.q = filters.q.trim();
    return params;
  }, [filters]);

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get("/posts", {
        params: queryParams,
      })
      .then((res) => {
        setPosts(res.data.posts);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: res.data.posts.length });
      })
      .catch((err) => setError(err.response?.data?.message || "Yazilar yuklenemedi"))
      .finally(() => setLoading(false));
  }, [queryParams]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === "page" ? value : 1 }));
  };

  return (
    <section className="container section">
      <div className="toolbar toolbar-wrap">
        <h1>Son Yazilar</h1>
        <div className="toolbar-controls">
          <input
            placeholder="Baslik veya icerik ara..."
            value={filters.q}
            onChange={(e) => updateFilter("q", e.target.value)}
          />
          <select value={filters.category} onChange={(e) => updateFilter("category", e.target.value)}>
            <option value="">Tum Kategoriler</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
          <select value={filters.sort} onChange={(e) => updateFilter("sort", e.target.value)}>
            <option value="newest">En Yeni</option>
            <option value="oldest">En Eski</option>
            <option value="mostViewed">En Cok Okunan</option>
          </select>
        </div>
      </div>

      {loading && <p>Yukleniyor...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && posts.length === 0 && <p>Henuz yayinlanmis yazi yok.</p>}

      <div className="post-grid">
        {posts.map((post) => (
          <article key={post._id} className="card">
            <h3>{post.title}</h3>
            <p className="muted">
              {post.category?.name} - {post.author?.username}
            </p>
            <p>{post.excerpt || "Detaylar icin yaziyi acin."}</p>
            <div className="card-footer">
              <span>
                {post.likes?.length || 0} begeni - {post.viewCount || 0} okunma
              </span>
              <Link to={`/posts/${post.slug}`} className="btn btn-sm">
                Devamini Oku
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="card-footer pagination">
        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => updateFilter("page", Math.max(1, filters.page - 1))}
          disabled={filters.page <= 1}
        >
          Onceki
        </button>
        <span>
          Sayfa {pagination.page} / {pagination.totalPages} - Toplam {pagination.total}
        </span>
        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => updateFilter("page", Math.min(pagination.totalPages, filters.page + 1))}
          disabled={filters.page >= pagination.totalPages}
        >
          Sonraki
        </button>
      </div>
    </section>
  );
}

export default Home;
