import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { isAuthenticated } from "../utils/auth";

function formatQuizCount(count) {
  const safeCount = Number.isFinite(Number(count)) ? Number(count) : 0;
  return safeCount > 0 ? `${safeCount} QUIZZES` : 'No Data';
}

function QuizArenaPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  const redirectGuestToLogin = (event, fromPath, message) => {
    if (isAuthenticated()) {
      return false;
    }

    if (event) {
      event.preventDefault();
    }

    navigate('/login', {
      state: {
        from: fromPath,
        message,
      },
    });

    return true;
  };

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
        setCategories([]);
      }
    };

    fetchCategories();
  }, []);

  const handleQuizStart = (event) => {
    redirectGuestToLogin(event, '/quiz/categories', 'Please login to play quizzes.');
  };

  const handleCategoryOpen = (event, slug) => {
    redirectGuestToLogin(
      event,
      `/quiz/category/${slug}`,
      'Please login to access quiz categories.',
    );
  };

  const handleExploreMore = (event) => {
    redirectGuestToLogin(event, '/quiz/categories', 'Please login to explore all quizzes.');
  };

  const displayedCategories = categories.slice(0, 8);

  return (
    <div className="quiz-arena-page bg-body-tertiary">
      <Header variant="main" showSearch />

      <section className="py-4 py-md-5 border-bottom">
        <div className="container">
          <div className="quiz-hero text-center rounded-4 p-4 p-md-5">
            <p className="quiz-chip d-inline-block mb-3">Academic Excellence</p>
            <h1 className="quiz-arena-title fw-bold mb-3">
              Quiz Arena: <span>Test Your</span>
              <br />
              <span>Knowledge</span>
            </h1>
            <p className="text-secondary mx-auto quiz-arena-subtitle mb-4">
              Challenge yourself with professionally curated quizzes across
              diverse academic disciplines and track your progress.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <NavLink
                to="/quiz/categories"
                onClick={handleQuizStart}
                className="btn btn-primary px-4"
              >
                Start Your First Quiz
              </NavLink>
              <NavLink to="/leaderboard" className="btn btn-light border px-4">
                View Leaderboard
              </NavLink>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Browse Categories</h2>
              <p className="small text-secondary mb-0">
                Explore specialized tracks and master your subject
              </p>
            </div>
            {categories.length > 8 && (
              <NavLink
                to="/quiz/categories"
                onClick={handleExploreMore}
                className="small fw-semibold text-decoration-none text-primary"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Explore More →
              </NavLink>
            )}
          </div>

          <div className="row g-3 g-md-4">
            {displayedCategories.length > 0 ? displayedCategories.map((item) => (
              <div className="col-12 col-md-6 col-lg-3" key={item.title}>
                <NavLink
                  to={`/quiz/category/${item.slug}`}
                  onClick={(event) => handleCategoryOpen(event, item.slug)}
                  className="text-decoration-none"
                >
                  <article
                    className="card h-100 border-0 shadow-sm rounded-4 quiz-category-card"
                    style={{ cursor: "pointer", transition: "transform 0.2s" }}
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
            )) : (
              <div className="col-12">
                <div className="card border-0 shadow-sm rounded-4">
                  <div className="card-body p-4 text-center">
                    <p className="mb-0 text-secondary">No Data</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  );
}

export default QuizArenaPage;
