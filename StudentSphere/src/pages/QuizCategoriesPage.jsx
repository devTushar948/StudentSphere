import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { isAuthenticated } from "../utils/auth";

function formatQuizCount(count) {
  const safeCount = Number.isFinite(Number(count)) ? Number(count) : 0;
  return safeCount > 0 ? `${safeCount} QUIZZES` : "No Data";
}

function QuizCategoriesPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/quiz-categories");
        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }

        const data = await response.json();
        const mappedCategories = (data.categories || []).map((category) => ({
          icon: category.icon || "◌",
          slug: category.slug || category.category_name?.toLowerCase().replace(/\s+/g, "-") || "general",
          title: category.category_name || "General",
          description: category.description || "Explore quizzes in this category.",
          quizzes: formatQuizCount(category.quiz_count),
          tone: category.tone || "cat-blue",
        }));

        setCategories(mappedCategories);
      } catch (error) {
        console.error("Error fetching categories:", error);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="quiz-categories-page bg-body-tertiary">
      <Header variant="main" showSearch />

      <section className="py-4 py-md-5 border-bottom">
        <div className="container">
          <div className="quiz-hero text-center rounded-4 p-4 p-md-5">
            <p className="quiz-chip d-inline-block mb-3">Choose Your Path</p>
            <h1 className="quiz-arena-title fw-bold mb-3">
              Browse Quiz <span>Categories</span>
              <br />
              <span>& Start Learning</span>
            </h1>
            <p className="text-secondary mx-auto quiz-arena-subtitle mb-4">
              Explore all available quiz categories and select the subject you
              want to master. Each category contains expertly crafted quizzes
              across multiple difficulty levels.
            </p>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="mb-4">
            <h2 className="fw-bold mb-1">All Categories</h2>
            <p className="small text-secondary mb-0">
              {categories.length} categories available
            </p>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <p className="text-secondary">Loading categories...</p>
            </div>
          ) : categories.length > 0 ? (
            <div className="row g-3 g-md-4">
              {categories.map((item) => (
                <div className="col-12 col-md-6 col-lg-3" key={item.slug}>
                  <NavLink
                    to={`/quiz/category/${item.slug}`}
                    className="text-decoration-none"
                  >
                    <article
                      className="card h-100 border-0 shadow-sm rounded-4 quiz-category-card"
                      style={{
                        cursor: "pointer",
                        transition: "transform 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.transform = "translateY(-4px)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.transform = "translateY(0)")
                      }
                    >
                      <div className="card-body p-3 p-md-4 d-flex flex-column">
                        <div className={`category-icon ${item.tone}`}>
                          {item.icon}
                        </div>
                        <h3 className="h5 fw-bold mt-3 mb-2">{item.title}</h3>
                        <p className="small text-secondary mb-4">
                          {item.description}
                        </p>

                        <div className="d-flex justify-content-between align-items-center mt-auto">
                          <span className="small fw-semibold text-secondary">
                            {item.quizzes}
                          </span>
                          <span className="arrow-btn">›</span>
                        </div>
                      </div>
                    </article>
                  </NavLink>
                </div>
              ))}
            </div>
          ) : (
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4 text-center">
                <p className="mb-0 text-secondary">No categories available</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer variant="main" />
    </div>
  );
}

export default QuizCategoriesPage;
