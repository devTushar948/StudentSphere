import { useEffect, useMemo, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { rules, useFormValidation } from "../validation/formValidation";
import { createIdeaComment, getIdeaById, getIdeaComments, getIdeasAll } from "../utils/ideaApi";

function formatRelativeTime(value) {
  if (!value) return "Posted recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Posted recently";
  const diffHours = Math.max(1, Math.round((Date.now() - date.getTime()) / (1000 * 60 * 60)));
  if (diffHours < 24) return `Posted ${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.max(1, Math.round(diffHours / 24));
  return `Posted ${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
}

function formatSlugName(slug) {
  return (slug || "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function IdeaDiscussionPage() {
  const { ideaSlug } = useParams();
  const [idea, setIdea] = useState(null);
  const [comments, setComments] = useState([]);
  const [relatedIdeas, setRelatedIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitMessage, setSubmitMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadDiscussion = async () => {
      setLoading(true);
      try {
        const [ideaResponse, commentsResponse] = await Promise.all([
          getIdeaById(ideaSlug),
          getIdeaComments(ideaSlug),
        ]);

        if (!mounted) return;
        setIdea(ideaResponse?.idea || null);
        setComments(commentsResponse?.comments || []);

        const categoryId = ideaResponse?.idea?.category?._id;
        if (categoryId) {
          const relatedResponse = await getIdeasAll(1, 3, {
            category: categoryId,
            status: "Published",
          });
          if (!mounted) return;
          setRelatedIdeas((relatedResponse?.ideas || []).filter((item) => item._id !== ideaResponse?.idea?._id).slice(0, 2));
        } else {
          setRelatedIdeas([]);
        }
      } catch {
        if (mounted) {
          setIdea(null);
          setComments([]);
          setRelatedIdeas([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDiscussion();

    return () => {
      mounted = false;
    };
  }, [ideaSlug]);

  const summary = useMemo(() => {
    const author = idea?.author_id || {};
    const category = idea?.category?.name || "Innovation";
    return {
      title: idea?.title || formatSlugName(ideaSlug) || "Idea Discussion",
      category,
      postedAgo: formatRelativeTime(idea?.createdAt),
      commentsCount: comments.length,
      views: `${idea?.views_count || 0}`,
      upvotes: idea?.likes || 0,
      author: {
        name: author.name || "Project Author",
        slug: author._id || "project-author",
        role: author.designation || author.professional_title || author.college || author.field_of_study || "Student Researcher",
        bio: author.bio || "Project author details are being updated.",
        image: author.profile_pic ? `/uploads/profilePics/${author.profile_pic}` : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80",
      },
    };
  }, [idea, comments.length, ideaSlug]);

  if (!idea && !loading) {
    return (
      <div className="idea-discussion-page bg-body-tertiary min-vh-100 d-flex flex-column">
        <Header variant="main" showSearch searchPlaceholder="Search ideas..." />
        <main className="py-4 py-md-5 flex-grow-1">
          <div className="container py-5 text-secondary">Discussion not found.</div>
        </main>
        <Footer variant="main" />
      </div>
    );
  }

  const validationRules = {
    comment: [
      rules.required("Please write a comment"),
      rules.minLength(3, "Comment must be at least 3 characters"),
      rules.maxLength(5000, "Comment cannot exceed 5000 characters"),
    ],
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    getInputClass,
    resetForm,
  } = useFormValidation({
    initialValues: {
      comment: "",
    },
    validationRules,
    onSubmit: async (formValues) => {
      setSubmitMessage("");
      try {
        const response = await createIdeaComment(ideaSlug, formValues.comment.trim());
        const createdComment = response?.comment;
        if (createdComment) {
          setComments((prev) => [createdComment, ...prev]);
        }
        setSubmitMessage("Comment posted successfully!");
        resetForm();
        setTimeout(() => {
          setSubmitMessage("");
        }, 2000);
      } catch {
        setSubmitMessage("Failed to post comment");
      }
    },
  });

  if (loading) {
    return (
      <div className="idea-discussion-page bg-body-tertiary min-vh-100 d-flex flex-column">
        <Header variant="main" showSearch searchPlaceholder="Search ideas..." />
        <main className="py-4 py-md-5 flex-grow-1">
          <div className="container text-secondary py-5">Loading discussion...</div>
        </main>
        <Footer variant="main" />
      </div>
    );
  }

  const commentsToRender = comments.map((comment, index) => ({
    id: comment._id || index + 1,
    name: comment.author_id?.name || "Community Member",
    text: comment.text,
    ago: comment.createdAt ? formatRelativeTime(comment.createdAt) : "Just now",
    highlight: index === 0,
    image: comment.author_id?.profile_pic ? `/uploads/profilePics/${comment.author_id.profile_pic}` : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
  }));

  return (
    <div className="idea-discussion-page bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" showSearch searchPlaceholder="Search ideas..." />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <p className="small text-secondary mb-3">
            <NavLink
              to="/ideas-hub"
              className="text-decoration-none text-secondary"
            >
              Ideas Hub
            </NavLink>
            <span className="mx-2">›</span>
            <span className="text-primary fw-semibold">Discussion</span>
          </p>

          <div className="row g-3 g-lg-4 align-items-start">
            <div className="col-12 col-lg-8">
              <h1 className="idea-discussion-title mb-2">{summary.title}</h1>
              <div className="d-flex align-items-center gap-2 flex-wrap mb-4">
                <span className="idea-detail-chip chip-category">
                  {summary.category}
                </span>
                <span className="small text-secondary">{summary.postedAgo}</span>
                <span className="small text-secondary">
                  💬 {summary.commentsCount} comments
                </span>
              </div>

              <div className="card border-0 shadow-sm idea-discussion-editor-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Post a Response</h2>
                  {submitMessage && (
                    <div className="alert alert-success mb-3">
                      {submitMessage}
                    </div>
                  )}
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="submit-editor-toolbar">B I ⌕ ≡</div>
                    <textarea
                      name="comment"
                      className={getInputClass(
                        "comment",
                        "form-control submit-idea-textarea",
                      )}
                      rows="4"
                      placeholder="Share your thoughts, feedback, or questions..."
                      value={values.comment}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    ></textarea>
                    {errors.comment && (
                      <div className="invalid-feedback d-block small mt-2">
                        {errors.comment}
                      </div>
                    )}

                    <div className="d-flex justify-content-end mt-3">
                      <button type="submit" className="btn btn-primary px-4">
                        Post Comment
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h3 className="h4 fw-bold mb-0">Community Discussion</h3>
                <p className="small text-secondary mb-0">
                  Sort by:{" "}
                  <span className="text-primary fw-semibold">Most Recent</span>
                </p>
              </div>

              <div className="d-grid gap-3">
                {commentsToRender.map((comment) => (
                  <article
                    className={`card border-0 shadow-sm idea-discussion-comment ${comment.highlight ? "active" : ""}`}
                    key={comment.id}
                  >
                    <div className="card-body p-3">
                      <div className="d-flex align-items-start gap-2">
                        <img
                          src={comment.image}
                          alt={comment.name}
                          className="idea-discussion-avatar"
                        />
                        <div className="w-100">
                          <div className="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
                            <p className="fw-semibold mb-0">{comment.name}</p>
                            <span className="small text-secondary">
                              {comment.ago}
                            </span>
                          </div>
                          <p className="small text-secondary mb-2">
                            {comment.text}
                          </p>
                          <button
                            type="button"
                            className="btn btn-link p-0 small text-decoration-none"
                          >
                            ↪ Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm idea-author-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <p className="small text-uppercase text-secondary fw-semibold mb-2">
                    Project Author
                  </p>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <img
                      src={summary.author.image}
                      alt={summary.author.name}
                      className="idea-author-avatar"
                    />
                    <div>
                      <p className="fw-semibold mb-0">{summary.author.name}</p>
                      <p className="small text-primary mb-0">
                        {summary.author.role}
                      </p>
                    </div>
                  </div>
                  <p className="small text-secondary mb-3">{summary.author.bio}</p>
                  <NavLink
                    to={`/profile/${summary.author.slug}`}
                    className="btn btn-primary w-100"
                  >
                    View Profile
                  </NavLink>
                </div>
              </div>

              <div className="card border-0 shadow-sm idea-author-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <p className="small text-uppercase text-secondary fw-semibold mb-2">
                    Quick Stats
                  </p>
                  <div className="d-flex gap-4">
                    <div>
                      <p className="h3 fw-bold text-primary mb-0">
                        {summary.views}
                      </p>
                      <p className="small text-secondary mb-0">Views</p>
                    </div>
                    <div>
                      <p className="h3 fw-bold text-primary mb-0">
                        {summary.upvotes}
                      </p>
                      <p className="small text-secondary mb-0">Upvotes</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm idea-author-card">
                <div className="card-body p-3 p-md-4">
                  <p className="small text-uppercase text-secondary fw-semibold mb-2">
                    Related Ideas
                  </p>
                  <div className="d-grid gap-2">
                    {relatedIdeas.length > 0 ? (
                      relatedIdeas.map((relatedIdea) => (
                        <div className="related-idea-row" key={relatedIdea._id}>
                          <p className="fw-semibold mb-0">{relatedIdea.title}</p>
                          <small className="text-secondary">
                            By {relatedIdea.author_id?.name || 'Student Contributor'} • {relatedIdea.createdAt ? formatRelativeTime(relatedIdea.createdAt) : 'Recently'}
                          </small>
                        </div>
                      ))
                    ) : (
                      <div className="related-idea-row">
                        <p className="fw-semibold mb-0">No related ideas yet</p>
                        <small className="text-secondary">Check back after more ideas are published.</small>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  );
}

export default IdeaDiscussionPage;
