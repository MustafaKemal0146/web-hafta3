import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "../api";

function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoKeywordsText, setSeoKeywordsText] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [noIndex, setNoIndex] = useState(false);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data.categories)).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    api
      .get("/auth/me/posts")
      .then((res) => {
        const post = res.data.posts.find((item) => item._id === id);
        if (!post) {
          setError("Yazi bulunamadi");
          return;
        }
        setTitle(post.title);
        setExcerpt(post.excerpt || "");
        setContent(post.content);
        setCategory(post.category?._id || "");
        setImage(post.imageUrl || "");
        setSeoTitle(post.seoTitle || "");
        setSeoDescription(post.seoDescription || "");
        setSeoKeywordsText((post.seoKeywords || []).join(", "));
        setCanonicalUrl(post.canonicalUrl || "");
        setOgImage(post.ogImage || "");
        setNoIndex(Boolean(post.noIndex));
      })
      .catch((err) => setError(err.response?.data?.message || "Yazi getirilemedi"));
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.put(`/posts/${id}`, {
        title,
        excerpt,
        content,
        category,
        imageUrl: image,
        seoTitle,
        seoDescription,
        seoKeywords: seoKeywordsText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        canonicalUrl,
        ogImage,
        noIndex,
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Yazi guncellenemedi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="container section">
      <h1>Yazi Duzenle</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Baslik
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Ozet
          <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
        </label>
        <label>
          Kategori
          <select value={category} onChange={(e) => setCategory(e.target.value)} required>
            <option value="">Seciniz</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Icerik
          <ReactQuill theme="snow" value={content} onChange={setContent} />
        </label>
        <h3>SEO Ayarlari</h3>
        <label>
          SEO Baslik
          <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
        </label>
        <label>
          SEO Aciklama
          <input value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} />
        </label>
        <label>
          SEO Anahtar Kelimeler (virgul ile)
          <input value={seoKeywordsText} onChange={(e) => setSeoKeywordsText(e.target.value)} />
        </label>
        <label>
          Canonical URL
          <input value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} />
        </label>
        <label>
          OG Gorsel URL
          <input value={ogImage} onChange={(e) => setOgImage(e.target.value)} />
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={noIndex} onChange={(e) => setNoIndex(e.target.checked)} />
          Bu yazi arama motorlarinda indekslenmesin
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Guncelleniyor..." : "Kaydet"}
        </button>
      </form>
    </section>
  );
}

export default EditPost;
