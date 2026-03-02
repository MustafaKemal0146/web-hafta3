import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

function PostDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [bookmarked, setBookmarked] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const applySeoMeta = useCallback((postData) => {
    if (!postData) return;
    document.title = postData.seoTitle || postData.title;

    const setMeta = (name, content, isProperty = false) => {
      const attr = isProperty ? "property" : "name";
      let tag = document.querySelector(`meta[${attr}="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attr, name);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content || "");
    };

    setMeta("description", postData.seoDescription || postData.excerpt || "");
    setMeta("og:title", postData.seoTitle || postData.title, true);
    setMeta("og:description", postData.seoDescription || postData.excerpt || "", true);
    setMeta("og:image", postData.ogImage || postData.imageUrl || "", true);
    setMeta("robots", postData.noIndex ? "noindex,nofollow" : "index,follow");
  }, []);

  const fetchPost = useCallback(() => {
    setLoading(true);
    setError("");
    api
      .get(`/posts/by-slug/${slug}`)
      .then((res) => {
        setPost(res.data.post);
        applySeoMeta(res.data.post);
      })
      .catch((err) => setError(err.response?.data?.message || "Yazi bulunamadi"))
      .finally(() => setLoading(false));
  }, [applySeoMeta, slug]);

  const fetchComments = useCallback(async () => {
    if (!post?._id) return;
    const res = await api.get(`/comments/post/${post._id}`);
    setComments(res.data.comments);
  }, [post?._id]);

  const fetchBookmarksState = useCallback(async () => {
    if (!user || !post?._id) return;
    try {
      const res = await api.get("/auth/me/bookmarks");
      const ids = res.data.bookmarks.map((item) => item._id);
      setBookmarked(ids.includes(post._id));
    } catch {
      setBookmarked(false);
    }
  }, [post?._id, user]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  useEffect(() => {
    fetchComments().catch(() => null);
    fetchBookmarksState().catch(() => null);
  }, [fetchComments, fetchBookmarksState]);

  const toggleLike = async () => {
    try {
      await api.put(`/posts/${post._id}/like`);
      fetchPost();
    } catch {
      setError("Begeni islemi basarisiz");
    }
  };

  const toggleBookmark = async () => {
    try {
      const res = await api.put(`/auth/me/bookmarks/${post._id}`);
      setBookmarked(res.data.bookmarked);
    } catch {
      setError("Favori islemi basarisiz");
    }
  };

  const submitComment = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    try {
      await api.post(`/comments/post/${post._id}`, { content: commentText });
      setCommentText("");
      fetchComments();
    } catch (err) {
      setError(err.response?.data?.message || "Yorum eklenemedi");
    }
  };

  const deleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      fetchComments();
    } catch (err) {
      setError(err.response?.data?.message || "Yorum silinemedi");
    }
  };

  if (loading) return <section className="container section">Yukleniyor...</section>;
  if (error) return <section className="container section error">{error}</section>;
  if (!post) return null;

  return (
    <section className="container section">
      <article className="post-detail">
        <h1>{post.title}</h1>
        <p className="muted">
          {post.author?.username} - {post.category?.name}
        </p>
        <p className="muted">{post.viewCount || 0} okunma</p>
        {post.imageUrl && <img src={post.imageUrl} alt={post.title} className="cover" />}
        <div dangerouslySetInnerHTML={{ __html: post.content }} />
        <div className="card-footer">
          <span>{post.likes?.length || 0} begeni</span>
          {user && (
            <div className="row-actions">
              <button className="btn btn-sm" type="button" onClick={toggleLike}>
                Begen / Geri Al
              </button>
              <button className="btn btn-sm btn-outline" type="button" onClick={toggleBookmark}>
                {bookmarked ? "Favoriden Cikar" : "Favoriye Ekle"}
              </button>
            </div>
          )}
        </div>
        <hr />
        <h3>Yorumlar ({comments.length})</h3>
        {user ? (
          <form onSubmit={submitComment} className="form">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Yorumunu yaz..."
              rows={4}
            />
            <button className="btn btn-sm" type="submit">
              Yorum Gonder
            </button>
          </form>
        ) : (
          <p className="muted">Yorum yapabilmek icin giris yapin.</p>
        )}
        <div className="list">
          {comments.map((comment) => (
            <div key={comment._id} className="card">
              <div className="card-footer">
                <strong>{comment.author?.username || "Kullanici"}</strong>
                {(user?.role === "admin" || user?.id === comment.author?._id) && (
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => deleteComment(comment._id)}>
                    Sil
                  </button>
                )}
              </div>
              <p>{comment.content}</p>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

export default PostDetail;
