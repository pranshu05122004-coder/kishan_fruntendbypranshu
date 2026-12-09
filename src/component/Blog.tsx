
import { useEffect, useState } from "react";
import { API_BASE } from "../config/api";

interface BlogPost {
  id: number;
  title: string;
  description: string;
  content: string;
  category: string;
  image: string;
  date: string;
  readTime: string;
  likesCount?: number;
  commentsCount?: number;
}

interface BlogComment {
  id: number;
  comment: string;
  userName: string;
  createdAt: string;
}

const blogPosts: BlogPost[] = [
  {
    id: 1,
    title: "What is Industrial Automation?",
    description:
      "Understand how industrial automation works and how it improves productivity, accuracy and efficiency.",
    content: `Industrial automation is the use of control systems, machines and technology to operate industrial processes with minimal human intervention.

It helps industries improve production speed, reduce human errors and maintain consistent product quality.

Common automation technologies include PLCs, sensors, robotics, SCADA systems and industrial controllers.

Today, industrial automation plays an important role in manufacturing, packaging, automotive and many other industries.`,
    category: "Automation",
    image:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=1000",
    date: "December 09, 2026",
    readTime: "4 min read",
  },
  {
    id: 2,
    title: "How to Choose the Right Industrial Products",
    description:
      "Learn the important factors to consider before selecting industrial equipment for your business.",
    content: `Choosing the right industrial products is important for the safety and performance of your operations.

Before purchasing any equipment, consider its application, specifications, quality, compatibility and maintenance requirements.

Always check product documentation and technical specifications. Choosing the right product can help reduce downtime and improve operational efficiency.

Consult an experienced technical professional when you are unsure about product selection.`,
    category: "Industrial Products",
    image:
      "https://images.unsplash.com/photo-1567789884554-0b844b597180?w=1000",
    date: "December 09, 2026",
    readTime: "5 min read",
  },
  {
    id: 3,
    title: "The Future of Technology in Manufacturing",
    description:
      "Explore how smart technology, robotics and connected machines are changing modern manufacturing.",
    content: `Modern manufacturing is changing rapidly with the introduction of smart technologies.

Robotics, artificial intelligence, Internet of Things and data analytics are helping industries make better decisions.

Smart factories can monitor equipment, identify problems and improve production processes using real-time information.

As technology develops, connected and intelligent manufacturing systems will become increasingly important.`,
    category: "Technology",
    image:
      "https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?w=1000",
    date: "December 09, 2026",
    readTime: "4 min read",
  },
];

function Blog() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [blogCounts, setBlogCounts] = useState<Record<number, { likesCount: number; commentsCount: number }>>({});
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);

  const getToken = () => localStorage.getItem("token");

  // Fetch latest blog counts from backend
  useEffect(() => {
    fetch(`${API_BASE}/blogs`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.blogs)) {
          const counts: Record<number, { likesCount: number; commentsCount: number }> = {};
          data.blogs.forEach((post: BlogPost) => {
            counts[post.id] = {
              likesCount: Number(post.likesCount || 0),
              commentsCount: Number(post.commentsCount || 0),
            };
          });
          setBlogCounts(counts);
        }
      })
      .catch((error) => console.error("Blog counts error:", error));
  }, []);

  // Load comments and current user's like status when opening a blog
  useEffect(() => {
    if (!selectedPost) return;

    let active = true;
    setCommentsLoading(true);
    setComments([]);
    setCommentText("");
    setLiked(false);

    const counts = blogCounts[selectedPost.id];
    setLikesCount(counts?.likesCount ?? selectedPost.likesCount ?? 0);

    fetch(`${API_BASE}/blogs/${selectedPost.id}/comments`)
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success) {
          setComments(data.comments || []);
        }
      })
      .catch((error) => console.error("Comments error:", error))
      .finally(() => {
        if (active) setCommentsLoading(false);
      });

    const token = getToken();

    if (token) {
      fetch(`${API_BASE}/blogs/${selectedPost.id}/like-status`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (active && data.success) {
            setLiked(Boolean(data.liked));
            setLikesCount(Number(data.likesCount || 0));
          }
        })
        .catch((error) => console.error("Like status error:", error));
    }

    return () => {
      active = false;
    };
  }, [selectedPost, blogCounts]);

  const handleLike = async () => {
    const token = getToken();

    if (!token) {
      alert("Please login to like this article.");
      return;
    }

    if (!selectedPost || likeLoading) return;

    setLikeLoading(true);

    try {
      const response = await fetch(`${API_BASE}/blogs/${selectedPost.id}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update like.");
      }

      setLiked(Boolean(data.liked));
      setLikesCount(Number(data.likesCount || 0));
      setBlogCounts((previous) => ({
        ...previous,
        [selectedPost.id]: {
          likesCount: Number(data.likesCount || 0),
          commentsCount: previous[selectedPost.id]?.commentsCount ?? selectedPost.commentsCount ?? 0,
        },
      }));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to update like.");
    } finally {
      setLikeLoading(false);
    }
  };

  const handleComment = async () => {
    const token = getToken();

    if (!token) {
      alert("Please login to comment on this article.");
      return;
    }

    if (!selectedPost || !commentText.trim() || commentLoading) return;

    setCommentLoading(true);

    try {
      const response = await fetch(`${API_BASE}/blogs/${selectedPost.id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comment: commentText.trim() }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to add comment.");
      }

      setComments((previous) => [data.comment, ...previous]);
      setCommentText("");

      setBlogCounts((previous) => ({
        ...previous,
        [selectedPost.id]: {
          likesCount: previous[selectedPost.id]?.likesCount ?? likesCount,
          commentsCount: (previous[selectedPost.id]?.commentsCount ?? selectedPost.commentsCount ?? 0) + 1,
        },
      }));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to add comment.");
    } finally {
      setCommentLoading(false);
    }
  };

  const categories = [
    "All",
    ...Array.from(new Set(blogPosts.map((post) => post.category))),
  ];

  const filteredPosts =
    selectedCategory === "All"
      ? blogPosts
      : blogPosts.filter(
          (post) => post.category === selectedCategory
        );

  return (
    <main className="blog-page">
      <section className="blog-hero" style={selectedPost ? { display: "none" } : undefined}>
        <span className="blog-tag">INDUSTRIAL DOCTOR INSIGHTS</span>
        <h1>
          Our <span>Blog</span>
        </h1>
        <p>
          Explore industrial automation, product knowledge,
          technical guides and the latest technology updates.
        </p>
      </section>

      <section className="blog-content">
        {selectedPost ? (
          <article className="blog-reader">
            <button className="blog-back" onClick={() => { setSelectedPost(null); setCurrentPage(0); }}>
              <i className="fas fa-arrow-left"></i> Back to Blogs
            </button>

            <div className="book">
              <div className="book-spine"></div>

              <div className="book-left">
                <span className="book-chapter">CHAPTER {String(currentPage + 1).padStart(2, "0")}</span>
                <h2>{selectedPost.title}</h2>
                <div className="book-line"></div>
                <p>{selectedPost.description}</p>
                <img src={selectedPost.image} alt={selectedPost.title} />
                <span className="book-category">{selectedPost.category}</span>
              </div>

              <div className="book-right" key={currentPage}>
                <div className="book-page-header">
                  <span>INDUSTRIAL DOCTOR</span>
                  <span>{selectedPost.category}</span>
                </div>

                <div className="book-page-content">
                  {selectedPost.content.split("\n\n")
                    .slice(currentPage * 2, currentPage * 2 + 2)
                    .map((paragraph, index) => (
                      <p key={currentPage * 2 + index}>{paragraph}</p>
                    ))}
                </div>

                <div className="book-page-footer">
                  <span>{selectedPost.title}</span>
                  <span>{currentPage + 1}</span>
                </div>
              </div>
            </div>

            <div className="book-controls">
              <button disabled={currentPage === 0} onClick={() => setCurrentPage(page => page - 1)}>
                <i className="fas fa-chevron-left"></i> Previous
              </button>

              <div className="book-progress">
                <div className="book-progress-track">
                  <div className="book-progress-fill" style={{ width: `${((currentPage + 1) / Math.max(1, Math.ceil(selectedPost.content.split("\n\n").length / 2))) * 100}%` }}></div>
                </div>
                <span>Page {currentPage + 1} of {Math.max(1, Math.ceil(selectedPost.content.split("\n\n").length / 2))}</span>
              </div>

              <button
                disabled={currentPage >= Math.ceil(selectedPost.content.split("\n\n").length / 2) - 1}
                onClick={() => setCurrentPage(page => page + 1)}
              >
                Next <i className="fas fa-chevron-right"></i>
              </button>
            </div>

            <div className="book-date">{selectedPost.date} • {selectedPost.readTime}</div>

            <section className="blog-engagement">
              <div className="blog-engagement-heading">
                <h3>Article Discussion</h3>
                <p>Share your thoughts and join the conversation.</p>
              </div>

              <button
                type="button"
                className={liked ? "blog-like-button liked" : "blog-like-button"}
                onClick={handleLike}
                disabled={likeLoading}
              >
                <i className="fas fa-heart"></i>
                {liked ? "Liked" : "Like Article"}
                <span>{likesCount}</span>
              </button>

              <div className="blog-comments">
                <h3>
                  Comments ({comments.length})
                </h3>

                <div className="blog-comment-form">
                  <textarea
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    placeholder="Write your comment..."
                    maxLength={2000}
                    rows={3}
                  />
                  <button
                    type="button"
                    onClick={handleComment}
                    disabled={commentLoading || !commentText.trim()}
                  >
                    {commentLoading ? "Posting..." : "Post Comment"}
                  </button>
                </div>

                {commentsLoading ? (
                  <p className="blog-comments-message">Loading comments...</p>
                ) : comments.length === 0 ? (
                  <p className="blog-comments-message">No comments yet. Be the first to comment!</p>
                ) : (
                  <div className="blog-comment-list">
                    {comments.map((comment) => (
                      <article className="blog-comment" key={comment.id}>
                        <div className="blog-comment-avatar">
                          {(comment.userName || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="blog-comment-body">
                          <strong>{comment.userName}</strong>
                          <p>{comment.comment}</p>
                          <span>
                            {comment.createdAt
                              ? new Date(comment.createdAt).toLocaleString()
                              : ""}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </article>
        ) : (
          <>
            <div className="blog-heading">
              <div>
                <span className="blog-small-title">
                  KNOWLEDGE & INFORMATION
                </span>
                <h2>Latest Articles</h2>
              </div>

              <span className="blog-count">
                {filteredPosts.length} Articles
              </span>
            </div>

            <div className="blog-filters">
              {categories.map((category) => (
                <button
                  key={category}
                  className={
                    selectedCategory === category
                      ? "blog-filter active"
                      : "blog-filter"
                  }
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="blog-grid">
              {filteredPosts.map((post) => (
                <article className="blog-card" key={post.id}>
                  <div className="blog-card-image">
                    <img src={post.image} alt={post.title} />
                  </div>

                  <div className="blog-card-body">
                    <span className="blog-category">
                      {post.category}
                    </span>

                    <h3>{post.title}</h3>

                    <p>{post.description}</p>

                    <div className="blog-card-footer">
                      <span>{post.readTime}</span>
                      <span className="blog-card-engagement">
                        <i className="fas fa-heart"></i> {blogCounts[post.id]?.likesCount ?? post.likesCount ?? 0}
                        <i className="fas fa-comment"></i> {blogCounts[post.id]?.commentsCount ?? post.commentsCount ?? 0}
                      </span>

                      <button
                        onClick={() => { setSelectedPost(post); setCurrentPage(0); }}
                      >
                        Read Article
                        <i className="fas fa-arrow-right"></i>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <style>{`
        .blog-page {
          min-height: 100vh;
          padding: 125px 0 70px;
          background: #f8f9fc;
          color: #182638;
        }

        .blog-hero {
          text-align: center;
          padding: 65px 20px;
          background: linear-gradient(135deg, #fff, #fff5f5);
          border-bottom: 1px solid #f0e5e5;
        }

        .blog-tag,
        .blog-small-title {
          color: #c62828;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .blog-hero h1 {
          margin: 15px 0;
          font-size: clamp(38px, 6vw, 58px);
          font-weight: 900;
        }

        .blog-hero h1 span {
          color: #c62828;
        }

        .blog-hero p {
          max-width: 650px;
          margin: auto;
          color: #687587;
          line-height: 1.8;
        }

        .blog-content {
          max-width: 1180px;
          margin: 55px auto 0;
          padding: 0 20px;
        }

        .blog-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }

        .blog-heading h2 {
          margin: 7px 0 0;
          font-size: 30px;
          font-weight: 900;
        }

        .blog-count {
          padding: 9px 15px;
          border-radius: 30px;
          background: #fff;
          color: #c62828;
          font-size: 13px;
          font-weight: 800;
        }

        .blog-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 30px;
        }

        .blog-filter {
          padding: 10px 18px;
          border: 1px solid #e3e7ed;
          border-radius: 25px;
          background: white;
          color: #526071;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .blog-filter.active {
          background: #c62828;
          border-color: #c62828;
          color: white;
        }

        .blog-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 25px;
        }

        .blog-card {
          overflow: hidden;
          border-radius: 16px;
          background: white;
          border: 1px solid #edf0f4;
          box-shadow: 0 8px 25px rgba(20, 35, 55, .06);
          transition: transform .25s ease, box-shadow .25s ease;
        }

        .blog-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 14px 30px rgba(20, 35, 55, .10);
        }

        .blog-card-image {
          width: 100%;
          height: 210px;
          overflow: hidden;
          background: #eee;
        }

        .blog-card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .3s ease;
        }

        .blog-card:hover .blog-card-image img {
          transform: scale(1.05);
        }

        .blog-card-body {
          padding: 20px;
        }

        .blog-category {
          color: #c62828;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .blog-card-body h3 {
          margin: 10px 0;
          font-size: 19px;
          font-weight: 800;
          line-height: 1.4;
        }

        .blog-card-body p {
          color: #718096;
          font-size: 14px;
          line-height: 1.7;
        }

        .blog-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-top: 20px;
          padding-top: 15px;
          border-top: 1px solid #edf0f4;
        }

        .blog-card-footer span {
          color: #8792a2;
          font-size: 12px;
        }

        .blog-card-footer button,
        .blog-back {
          border: 0;
          background: transparent;
          color: #c62828;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
        }

        .blog-card-footer button i {
          margin-left: 7px;
        }

        .blog-article {
          max-width: 850px;
          margin: auto;
          padding: 30px;
          border-radius: 16px;
          background: white;
          box-shadow: 0 8px 25px rgba(20, 35, 55, .06);
        }

        .blog-back {
          margin-bottom: 25px;
        }

        .blog-article-image {
          width: 100%;
          max-height: 430px;
          object-fit: cover;
          border-radius: 12px;
          margin-bottom: 25px;
        }

        .blog-article h1 {
          margin: 12px 0;
          font-size: clamp(28px, 5vw, 40px);
          font-weight: 900;
        }

        .blog-meta {
          color: #8792a2;
          font-size: 13px;
          margin-bottom: 20px;
        }

        .blog-article-description {
          color: #526071;
          font-size: 17px;
          line-height: 1.8;
        }

        .blog-article-content p {
          color: #526071;
          font-size: 15px;
          line-height: 1.9;
          margin: 18px 0;
        }


        
        .blog-reader {
          width: calc(100% - 32px);
          max-width: 1650px;
          margin: 0 auto;
          animation: reader-open 1s cubic-bezier(.2,.75,.25,1) both;
        }

        @keyframes reader-open {
          0% { opacity: 0; transform: perspective(1400px) rotateX(8deg) scale(.94); }
          60% { opacity: 1; }
          100% { opacity: 1; transform: perspective(1400px) rotateX(0) scale(1); }
        }
    
                .book { display:grid; grid-template-columns:1fr 1fr; position:relative; background:#e9ddc8; padding:28px; min-height:720px; border-radius:9px 18px 18px 9px; box-shadow:0 22px 55px rgba(44,32,20,.18); perspective:1200px; }
        .book-spine { position:absolute; top:18px; bottom:18px; left:50%; width:14px; transform:translateX(-50%); background:linear-gradient(90deg,#b9a487,#f1e5d2,#b9a487); z-index:2; box-shadow:0 0 12px rgba(60,40,20,.15); }
        .book-left,.book-right { min-height:680px; padding:60px; background:repeating-linear-gradient(0deg,transparent,transparent 31px,rgba(130,105,75,.045) 32px),#fffaf0; color:#403629; }
        .book-left { border-radius:5px 0 0 5px; box-shadow:inset -12px 0 20px rgba(80,60,35,.08); }
        .book-right { position:relative; border-radius:0 5px 5px 0; box-shadow:inset 12px 0 20px rgba(80,60,35,.08); transform-origin:left center; animation:book-page-turn .95s cubic-bezier(.22,.61,.36,1) both; backface-visibility:hidden; }
        @keyframes book-page-turn { 0% { opacity:.2; transform:perspective(1400px) rotateY(-22deg); } 55% { opacity:.8; } 100% { opacity:1; transform:perspective(1400px) rotateY(0); } }
        .book-chapter { color:#b22b2b; font-size:11px; font-weight:900; letter-spacing:2px; }
        .book-left h2 { margin:30px 0 20px; font-family:Georgia,serif; font-size:38px; line-height:1.35; color:#34291f; }
        .book-line { width:55px; height:3px; background:#c62828; margin:20px 0; }
        .book-left p { font-family:Georgia,serif; color:#786b5b; font-size:18px; line-height:1.9; }
        .book-left img { width:100%; height:250px; object-fit:cover; margin-top:20px; border-radius:3px; }
        .book-category { display:block; margin-top:18px; color:#b22b2b; font-size:11px; font-weight:800; letter-spacing:2px; text-transform:uppercase; }
        .book-page-header,.book-page-footer { display:flex; justify-content:space-between; gap:10px; color:#988570; font-size:10px; font-weight:800; letter-spacing:1px; }
        .book-page-header { padding-bottom:15px; border-bottom:1px solid #e5d8c5; }
        .book-page-content { padding:20px 0; }
        .book-page-content p { color:#42382d; font-family:Georgia,serif; font-size:16px; line-height:2; text-align:justify; margin-bottom:20px; }
        .book-page-footer { position:absolute; bottom:35px; left:38px; right:38px; padding-top:12px; border-top:1px solid #e5d8c5; }
        .book-controls { display:flex; justify-content:space-between; align-items:center; gap:15px; margin:25px 0; }
        .book-controls button { padding:12px 20px; border:1px solid #e2d5c3; border-radius:7px; background:#fff; color:#9f2929; font-weight:800; cursor:pointer; }
        .book-controls button:disabled { opacity:.35; cursor:not-allowed; }
        .book-progress { flex:1; max-width:250px; text-align:center; }
        .book-progress-track { height:5px; background:#eadfce; border-radius:10px; overflow:hidden; margin-bottom:8px; }
        .book-progress-fill { height:100%; background:#c62828; border-radius:10px; transition:width .4s ease; }
        .book-progress span,.book-date { color:#8a7863; font-size:12px; }
        .book-date { text-align:center; margin-top:15px; }

        .blog-card-engagement {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #c62828 !important;
          font-weight: 700;
        }

        .blog-card-engagement i {
          margin-left: 5px;
        }

        .blog-engagement {
          max-width: 1100px;
          margin: 35px auto 0;
          padding: 30px;
          background: #fff;
          border: 1px solid #eee5dc;
          border-radius: 12px;
          box-shadow: 0 8px 25px rgba(20, 35, 55, .05);
        }

        .blog-engagement-heading h3,
        .blog-comments h3 {
          margin: 0 0 8px;
          color: #34291f;
          font-size: 22px;
          font-weight: 800;
        }

        .blog-engagement-heading p {
          color: #817566;
          margin: 0 0 22px;
        }

        .blog-like-button {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 12px 20px;
          border: 1px solid #c62828;
          border-radius: 25px;
          background: #fff;
          color: #c62828;
          font-weight: 800;
          cursor: pointer;
        }

        .blog-like-button.liked {
          background: #c62828;
          color: #fff;
        }

        .blog-like-button:disabled {
          opacity: .6;
          cursor: wait;
        }

        .blog-like-button span {
          padding-left: 9px;
          border-left: 1px solid currentColor;
        }

        .blog-comments {
          margin-top: 32px;
          padding-top: 25px;
          border-top: 1px solid #eee5dc;
        }

        .blog-comment-form {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
          margin: 18px 0 25px;
        }

        .blog-comment-form textarea {
          width: 100%;
          padding: 14px;
          border: 1px solid #e5ddd4;
          border-radius: 8px;
          resize: vertical;
          outline: none;
          color: #403629;
          font: inherit;
        }

        .blog-comment-form textarea:focus {
          border-color: #c62828;
        }

        .blog-comment-form button {
          padding: 11px 20px;
          border: 0;
          border-radius: 7px;
          background: #c62828;
          color: #fff;
          font-weight: 800;
          cursor: pointer;
        }

        .blog-comment-form button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .blog-comments-message {
          color: #8a7863;
          font-size: 14px;
        }

        .blog-comment-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .blog-comment {
          display: flex;
          gap: 13px;
          padding: 16px;
          background: #fffaf5;
          border: 1px solid #f0e8df;
          border-radius: 9px;
        }

        .blog-comment-avatar {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #c62828;
          color: #fff;
          font-weight: 800;
        }

        .blog-comment-body {
          min-width: 0;
        }

        .blog-comment-body strong {
          color: #34291f;
          font-size: 14px;
        }

        .blog-comment-body p {
          margin: 7px 0;
          color: #5f554a;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .blog-comment-body span {
          color: #9a8d7d;
          font-size: 11px;
        }

        @media (max-width: 900px) {

          .blog-reader { width:calc(100% - 20px); }
          .book { grid-template-columns:1fr; padding:10px; min-height:auto; }
          .book-spine { display:none; }
          .book-left,.book-right { min-height:350px; padding:25px; }
          .book-left { border-radius:5px 5px 0 0; }
          .book-right { border-radius:0 0 5px 5px; }
          .book-page-footer { left:25px; right:25px; bottom:20px; }
          .book-controls button { padding:10px 12px; font-size:12px; }
          .blog-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .blog-page {
            padding-top: 105px;
          }

          .blog-hero {
            padding: 45px 18px;
          }

          .blog-grid {
            grid-template-columns: 1fr;
          }

          .blog-heading h2 {
            font-size: 25px;
          }

          .blog-article {
            padding: 18px;
          }
        }
      `}</style>
    </main>
  );
}

export default Blog;
