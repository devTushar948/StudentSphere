import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import editorConfig from "../utils/editor";
import { getToken } from "../utils/auth";
import { rules, useFormValidation } from "../validation/formValidation";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";



function SubmitIdeaPage() {
  const navigate = useNavigate();
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [heroUploading, setHeroUploading] = useState(false);
  const [heroUrl, setHeroUrl] = useState("");
  const [editorContent, setEditorContent] = useState("");
  const [categories, setCategories] = useState([]);
  const editorRef = useRef(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/quiz-categories");
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories || []);
        }
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const validationRules = {
    ideaTitle: [
      rules.required("Idea title is required"),
      rules.minLength(5, "Title must be at least 5 characters"),
      rules.maxLength(100, "Title must not exceed 100 characters"),
    ],
    category: [rules.required("Please select a category")],
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    getInputClass,
    setFieldValue,
  } = useFormValidation({
    initialValues: {
      ideaTitle: "",
      category: "",
    },
    validationRules,
    onSubmit: async (formValues) => {
      setSubmitMessage("");
      setSubmitError("");
      
      // Validate editor content
      const plainText = editorContent.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
      if (!plainText || plainText.length < 10) {
        setSubmitError("Description must be at least 10 characters");
        return;
      }

      try {
        const payload = {
          title: formValues.ideaTitle,
          category: formValues.category,
          description: editorContent,
          hero_image: heroUrl || null,
        };

        const token = getToken();
        const res = await fetch("/api/ideas", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => null);
          throw new Error(err?.message || "Failed to submit idea");
        }

        setSubmitMessage("Your idea has been submitted successfully for review.");
        setTimeout(() => navigate("/ideas-hub"), 1200);
      } catch (error) {
        setSubmitError(error.message || "Failed to submit idea");
      }
    },
  });

  const handleHeroSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHeroUploading(true);
    try {
      const form = new FormData();
      form.append('hero', file);
      const res = await fetch('/api/uploads/idea-hero', { method: 'POST', body: form });
      if (!res.ok) throw new Error('Hero upload failed');
      const data = await res.json();
      setHeroUrl(data.url);
    } catch (err) {
      console.error(err);
      setSubmitError('Failed to upload hero image');
    } finally {
      setHeroUploading(false);
    }
  };

  return (
    <div className="submit-idea-page bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" showSearch searchPlaceholder="Search ideas..." />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <div className="text-center mb-4">
            <h1 className="fw-bold mb-2">Submit an Idea</h1>
            <p className="text-secondary mb-0 submit-idea-subtitle mx-auto">
              Share your academic project or campus improvement proposal with
              the Student Sphere community.
            </p>
          </div>

          <div className="card border-0 shadow-sm submit-idea-card mx-auto">
            <div className="submit-idea-banner text-center text-white p-4">
              <p className="mb-1 fs-4">◉</p>
              <p className="small mb-0 text-uppercase fw-semibold">
                Project Proposal Form
              </p>
            </div>

            <div className="card-body p-3 p-md-4 p-xl-5">
              {submitMessage && (
                <div className="alert alert-success mb-3">{submitMessage}</div>
              )}
              {submitError && (
                <div className="alert alert-danger mb-3">{submitError}</div>
              )}

              <form onSubmit={handleSubmit} className="d-grid gap-3" noValidate>
                <div>
                  <label className="form-label submit-idea-label">
                    Idea Title
                  </label>
                  <input
                    name="ideaTitle"
                    className={getInputClass(
                      "ideaTitle",
                      "form-control submit-idea-input",
                    )}
                    placeholder="e.g., Campus Rooftop Garden Initiative"
                    value={values.ideaTitle}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {errors.ideaTitle && (
                    <div className="invalid-feedback d-block small">
                      {errors.ideaTitle}
                    </div>
                  )}
                </div>

                <div>
                  <label className="form-label submit-idea-label">
                    Category
                  </label>
                  <input
                    type="text"
                    name="category"
                    list="category-list"
                    className={getInputClass(
                      "category",
                      "form-control submit-idea-input",
                    )}
                    placeholder="Select or type a category"
                    value={values.category}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <datalist id="category-list">
                    {categories.map((item) => (
                      <option key={item._id} value={item.category_name || item.name} />
                    ))}
                  </datalist>
                  {errors.category && (
                    <div className="invalid-feedback d-block small">
                      {errors.category}
                    </div>
                  )}
                </div>

                <div>
                  <label className="form-label submit-idea-label">
                    Description
                  </label>
                  <Editor
                    apiKey="qagffr3pkuv17a8on1afax661irst1hbr4e6tbv888sz91jc"
                    ref={editorRef}
                    value={editorContent}
                    onEditorChange={(content) => setEditorContent(content)}
                    init={editorConfig}
                  />
                  {editorContent.replace(/<[^>]*>/g, '').trim().length > 0 && editorContent.replace(/<[^>]*>/g, '').trim().length < 10 && (
                    <div className="invalid-feedback d-block small" style={{ display: 'block' }}>
                      Description must be at least 10 characters
                    </div>
                  )}
                </div>

                <div>
                  <label className="form-label submit-idea-label">Hero Image</label>
                  <input type="file" accept="image/*" className="form-control mb-2" onChange={handleHeroSelect} />
                  {heroUploading && <div className="small text-secondary mb-2">Uploading hero image...</div>}
                  {heroUrl && (
                    <div className="mb-2">
                      <img src={heroUrl} alt="Hero" style={{ maxWidth: '160px', borderRadius: 8 }} />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary submit-idea-submit-btn mt-2"
                >
                  Submit for Feedback ▷
                </button>
              </form>
            </div>
          </div>

          <div className="d-flex justify-content-center gap-4 small text-secondary mt-3 flex-wrap">
            <span>◌ Secure & Private</span>
            <span>◌ Publicly Visible</span>
            <span>◌ Your IP Protected</span>
          </div>

          <div className="text-center mt-3">
            <NavLink
              to="/ideas-hub"
              className="btn btn-link text-decoration-none"
            >
              ← Back to Ideas Hub
            </NavLink>
          </div>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  );
}

export default SubmitIdeaPage;
