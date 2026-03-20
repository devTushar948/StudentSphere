import { useMemo, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { rules, useFormValidation } from "../validation/formValidation";

const ideaSummaryBySlug = {
  "ai-personalized-learning-assistant": {
    title:
      "AI-Driven Personalized Learning Assistant for Neurodivergent Students",
    category: "Education Tech",
    postedAgo: "Posted 2 days ago",
    commentsCount: 14,
    views: "2.4k",
    upvotes: 156,
    author: {
      name: "Alex Rivera",
      slug: "alex-rivera",
      role: "EdTech Researcher",
      bio: "Graduate student at Stanford CSE specializing in accessibility and generative AI for personalized learning pathways.",
      image:
        "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=80",
    },
  },
};

const initialComments = [
  {
    id: 1,
    name: "Sarah Chen",
    text: "This is a fantastic initiative. Have you considered integrating with existing LMS platforms like Canvas or Moodle? The seamless data flow could really help personalize the AI models faster.",
    ago: "4h ago",
    highlight: false,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
  },
  {
    id: 2,
    name: "Alex Rivera",
    text: "That's a great point, Sarah! We are currently looking into the LTI standard to ensure compatibility. Integration is definitely on our Q3 roadmap.",
    ago: "2h ago",
    highlight: true,
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120&q=80",
  },
  {
    id: 3,
    name: "Marcus Johnson",
    text: "I'm particularly interested in how you handle data privacy for neurodivergent students. Are there specific protocols you're following for HIPAA or GDPR compliance?",
    ago: "1d ago",
    highlight: false,
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
  },
];

function formatSlugName(slug) {
  return (slug || "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function IdeaDiscussionPage() {
  const { ideaSlug } = useParams();

  const idea = useMemo(() => {
    return (
      ideaSummaryBySlug[ideaSlug] || {
        title: formatSlugName(ideaSlug) || "Idea Discussion",
        category: "Innovation",
        postedAgo: "Posted recently",
        commentsCount: initialComments.length,
        views: "1.1k",
        upvotes: 74,
        author: {
          name: "Project Author",
          slug: "project-author",
          role: "Student Researcher",
          bio: "Project author details are being updated.",
          image:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80",
        },
      }
    );
  }, [ideaSlug]);

  const [comments, setComments] = useState(initialComments);
  const [submitMessage, setSubmitMessage] = useState("");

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
    onSubmit: (formValues) => {
      setSubmitMessage("");
      try {
        const trimmed = formValues.comment.trim();
        setComments((prev) => [
          {
            id: prev.length + 1,
            name: "You",
            text: trimmed,
            ago: "Just now",
            highlight: true,
            image:
              "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
          },
          ...prev,
        ]);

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
              <h1 className="idea-discussion-title mb-2">{idea.title}</h1>
              <div className="d-flex align-items-center gap-2 flex-wrap mb-4">
                <span className="idea-detail-chip chip-category">
                  {idea.category}
                </span>
                <span className="small text-secondary">{idea.postedAgo}</span>
                <span className="small text-secondary">
                  💬 {comments.length} comments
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
                {comments.map((comment) => (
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
                      src={idea.author.image}
                      alt={idea.author.name}
                      className="idea-author-avatar"
                    />
                    <div>
                      <p className="fw-semibold mb-0">{idea.author.name}</p>
                      <p className="small text-primary mb-0">
                        {idea.author.role}
                      </p>
                    </div>
                  </div>
                  <p className="small text-secondary mb-3">{idea.author.bio}</p>
                  <NavLink
                    to={`/profile/${idea.author.slug}`}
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
                        {idea.views}
                      </p>
                      <p className="small text-secondary mb-0">Views</p>
                    </div>
                    <div>
                      <p className="h3 fw-bold text-primary mb-0">
                        {idea.upvotes}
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
                    <div className="related-idea-row">
                      <p className="fw-semibold mb-0">
                        VR Environments for Sensory Integration
                      </p>
                      <small className="text-secondary">
                        By Jordan L. • 3 days ago
                      </small>
                    </div>
                    <div className="related-idea-row">
                      <p className="fw-semibold mb-0">
                        Gamified Focus App for ADHD Students
                      </p>
                      <small className="text-secondary">
                        By Jordan P. • 1 week ago
                      </small>
                    </div>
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
