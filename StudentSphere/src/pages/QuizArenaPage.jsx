import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { isAuthenticated } from "../utils/auth";

const fallbackCategories = [
  {
    icon: "▹",
    slug: "programming",
    title: "Programming",
    description: "Master Python, Java, C++, and modern web technologies.",
    quizzes: "120 QUIZZES",
    tone: "cat-blue",
  },
  {
    icon: "Σ",
    slug: "mathematics",
    title: "Mathematics",
    description: "From Calculus to Linear Algebra, test your logic and numbers.",
    quizzes: "85 QUIZZES",
    tone: "cat-orange",
  },
  {
    icon: "⚗",
    slug: "science",
    title: "Science",
    description: "Physics, Chemistry, and Biology essentials for advanced students.",
    quizzes: "150 QUIZZES",
    tone: "cat-green",
  },
  {
    icon: "⌘",
    slug: "technology",
    title: "Technology",
    description: "Stay updated with AI, Blockchain, and the latest hardware.",
    quizzes: "95 QUIZZES",
    tone: "cat-violet",
  },
  {
    icon: "◍",
    slug: "current-affairs",
    title: "Current Affairs",
    description: "Global news, politics, and socio-economic updates.",
    quizzes: "60 QUIZZES",
    tone: "cat-red",
  },
  {
    icon: "✦",
    slug: "literature",
    title: "Literature",
    description: "Classic works, modern novels, and linguistics analysis.",
    quizzes: "45 QUIZZES",
    tone: "cat-indigo",
  },
  {
    icon: "⚖",
    slug: "economics",
    title: "Economics",
    description: "Macro and micro theories, global markets, and fiscal policy.",
    quizzes: "72 QUIZZES",
    tone: "cat-yellow",
  },
  {
    icon: "◌",
    slug: "history-of-art",
    title: "History of Art",
    description: "Periods, movements, and key figures that shaped visual culture.",
    quizzes: "38 QUIZZES",
    tone: "cat-pink",
  },
];

function QuizArenaPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState(fallbackCategories);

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
          quizzes: category.quizzes_label || "0 QUIZZES",
          tone: category.tone || "cat-blue",
        }));

        setCategories(mappedCategories);
      } catch (error) {
        setCategories(fallbackCategories);
      }
    };

    fetchCategories();
  }, []);

  const firstCategorySlug = categories[0]?.slug || "programming";

  const handleQuizStart = (event) => {
    if (isAuthenticated()) {
      return;
    }

    event.preventDefault();
    const shouldLogin = window.confirm(
      "Please login to play quizzes. Continue to Login?",
    );

    if (shouldLogin) {
      navigate("/login", {
        state: {
          from: `/quiz/category/${firstCategorySlug}`,
          message: "Please login to play quizzes.",
        },
      });
    }
  };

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
                to={`/quiz/category/${firstCategorySlug}`}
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
            <button
              type="button"
              className="small fw-semibold text-decoration-none text-primary"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              View All →
            </button>
          </div>

          <div className="row g-3 g-md-4">
            {categories.map((item) => (
              <div className="col-12 col-md-6 col-lg-3" key={item.title}>
                <NavLink
                  to={`/quiz/category/${item.slug}`}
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
            ))}
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  );
}

export default QuizArenaPage;
