import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "../api";

function CreatePost() {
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

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    const res = await api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setImage(res.data.url);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await api.post("/posts", {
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
      navigate(`/posts/${res.data.post.slug}`);
    } catch (err) {
      setError(err.response?.data?.message || "Yazi olusturulamadi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="container section">
      <h1>Yeni Yazi Olustur</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Baslik
          <input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={5} />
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
          Kapak Gorseli
          <input type="file" accept="image/*" onChange={handleUpload} />
        </label>
        {image && <p className="muted">Yuklendi: {image}</p>}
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
          {saving ? "Kaydediliyor..." : "Yayina Gonder"}
        </button>
      </form>
    </section>
  );
}

export default CreatePost;
