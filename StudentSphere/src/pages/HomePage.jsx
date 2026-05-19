import { useEffect, useState } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { NavLink, useNavigate } from "react-router-dom";
import { getIdeasAll } from "../utils/ideaApi";
import { getQuizCategories, getTopStudents, getAllMentors, getRandomQuizzes } from "../utils/homeApi";
import { isAuthenticated } from "../utils/auth";

function formatRelativeTime(value) {
  if (!value) return "Recently";
  const createdAt = new Date(value);
  if (Number.isNaN(createdAt.getTime())) return "Recently";
  const diffMs = Date.now() - createdAt.getTime();
  const diffHours = Math.max(1, Math.round(diffMs / (1000 * 60 * 60)));
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.max(1, Math.round(diffHours / 24));
  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
}

function pickTone(categoryName = "") {
  const normalized = categoryName.toLowerCase();
  if (normalized.includes("sustain")) return "ih-tag-green";
  if (normalized.includes("fin")) return "ih-tag-yellow";
  if (normalized.includes("health")) return "ih-tag-red";
  if (normalized.includes("social")) return "ih-tag-violet";
  if (normalized.includes("education")) return "ih-tag-purple";
  if (normalized.includes("artificial") || normalized.includes("ai")) return "ih-tag-blue";
  return "ih-tag-blue";
}

function truncateText(value = "", limit = 40) {
  const normalized = String(value).trim();
  if (!normalized) return "";
  if (normalized.length <= limit) return normalized;
  return `${normalized.slice(0, limit).trim()}...`;
}

function getIdeaImageSrc(idea = {}) {
  const source = idea.hero_image || idea.media?.[0] || "";
  if (!source)
    return "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80";
  if (source.startsWith("http://") || source.startsWith("https://")) return source;
  if (source.startsWith("/uploads/")) return `http://localhost:5000${source}`;
  if (source.includes("/")) return `http://localhost:5000/${source.replace(/^\/+/, "")}`;
  return `http://localhost:5000/uploads/ideaHero/${source}`;
}

const highlights = [
  {
    icon: "⚡",
    title: "Quiz Battles",
    subtitle: "Real-time competition",
    tone: "hl-blue",
  },
  {
    icon: "👥",
    title: "Community",
    subtitle: "Connect with peers",
    tone: "hl-violet",
  },
  {
    icon: "💡",
    title: "Expert Feedback",
    subtitle: "Improve your ideas",
    tone: "hl-green",
  },
  {
    icon: "📚",
    title: "Skills",
    subtitle: "Growth tracking",
    tone: "hl-amber",
  },
];

function HomePage() {
  const navigate = useNavigate()
  const [featuredIdeas, setFeaturedIdeas] = useState([])
  const [quizCards, setQuizCards] = useState([])
  const [topPerformers, setTopPerformers] = useState([])
  const [mentors, setMentors] = useState([])

  const handleIdeaOpen = (event, ideaId) => {
    if (!isAuthenticated()) {
      if (event) event.preventDefault()
      navigate("/login", {
        state: {
          from: `/ideas-hub/${ideaId}`,
          message: "Please login to view idea details.",
        },
      })
      return
    }
    navigate(`/ideas-hub/${ideaId}`)
  }

  const handleStartQuiz = (event, quizId) => {
    if (!isAuthenticated()) {
      if (event) event.preventDefault()
      navigate("/login", {
        state: {
          from: `/home`,
          message: "Please login to play quizzes.",
        },
      })
      return
    }
    navigate(`/quiz/session?quizId=${quizId}`, { state: { quizId } })
  }

  const handleMentorClick = (mentorId) => {
    if (!isAuthenticated()) {
      navigate("/login", {
        state: {
          from: `/home`,
          message: "Please login to view mentor profiles.",
        },
      })
      return
    }
    navigate(`/mentor-profile/${mentorId}`)
  }

  useEffect(() => {
    let mounted = true

    const loadData = async () => {
      try {
        // Load featured ideas
        const ideasResponse = await getIdeasAll(1, 3)
        if (mounted) setFeaturedIdeas(ideasResponse?.ideas || [])

        // Load random quizzes for Quiz Arena
        const quizzesResponse = await getRandomQuizzes(5)
        if (mounted && quizzesResponse?.quizzes) {
          const formattedQuizCards = quizzesResponse.quizzes.map((quiz) => ({
            id: quiz._id,
            title: quiz.quiz_title || "Quiz",
            slug: quiz._id,
            difficulty: quiz.difficulty_level || "Medium",
            category: quiz.category?.category_name || "General",
            time_limit: quiz.time_limit || 15,
          }))
          setQuizCards(formattedQuizCards)
        }

        // Load top students
        const leaderboardResponse = await getTopStudents(10)
        if (mounted && leaderboardResponse?.topStudents) {
          setTopPerformers(leaderboardResponse.topStudents)
        }

        // Load mentors and shuffle them
        const mentorsResponse = await getAllMentors(1, 10)
        if (mounted && mentorsResponse?.mentors) {
          // Shuffle mentors array to show different ones each time
          const shuffled = [...mentorsResponse.mentors].sort(() => Math.random() - 0.5)
          const formattedMentors = shuffled.slice(0, 3).map((mentor) => ({
            id: mentor._id,
            name: mentor.name,
            role: mentor.professional_title || "Expert",
            quote: mentor.bio || "Passionate about helping students grow and excel.",
          }))
          setMentors(formattedMentors)
        }
      } catch (error) {
        console.error("Error loading home page data:", error)
        // Set default empty states on error
        if (mounted) {
          setFeaturedIdeas([])
          setQuizCards([])
          setTopPerformers([])
          setMentors([])
        }
      }
    }

    loadData()

    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="student-home bg-body-tertiary">
      <Header variant="main" />

      <section className="home-hero border-bottom">
        <div className="container py-5">
          <div className="row align-items-center g-4 g-xl-5">
            <div className="col-lg-6">
              <h1 className="home-title mb-3">
                Learn, Compete,
                <br />
                and <span>Share Ideas</span>
              </h1>
              <p className="text-secondary mb-4 home-subtitle">
                The ultimate collaborative platform for students. Challenge
                yourself with expert quizzes, showcase your innovative ideas,
                and grow with mentor guidance.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <NavLink
                  to="/quiz"
                  className="btn btn-primary px-4 py-2 shadow-sm"
                >
                  Start Quiz
                </NavLink>
                <NavLink
                  to="/ideas-hub"
                  className="btn btn-light border px-4 py-2 text-primary"
                >
                  Explore Ideas
                </NavLink>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-card shadow-lg border-0 rounded-4 bg-white p-3">
                <img
                  src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80"
                  alt="Students learning"
                  className="w-100 rounded-3 home-hero-image"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-4 bg-white border-bottom">
        <div className="container">
          <div className="row g-3">
            {highlights.map((item) => (
              <div className="col-12 col-sm-6 col-lg-3" key={item.title}>
                <div
                  className={`card border-0 rounded-4 h-100 highlight-card ${item.tone}`}
                >
                  <div className="card-body text-center py-4">
                    <div className="highlight-icon mx-auto mb-2">
                      {item.icon}
                    </div>
                    <h3 className="h6 fw-bold mb-1">{item.title}</h3>
                    <p className="small text-secondary mb-0">{item.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5 bg-body-tertiary border-bottom">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Quiz Arena</h2>
              <p className="small text-secondary mb-0">
                Test your knowledge across diverse subjects
              </p>
            </div>
            <NavLink
              to="/quiz"
              className="small fw-semibold text-decoration-none"
            >
              View All Quizzes →
            </NavLink>
          </div>
          <div className="row g-3">
            {quizCards.map((quiz) => (
              <div className="col-12 col-sm-6 col-lg" key={quiz.id}>
                <div className="card border-0 rounded-4 shadow-sm h-100 d-flex flex-column">
                  <div className="card-body p-4 d-flex flex-column">
                    <div className="mb-3">
                      <span className="badge bg-primary-subtle text-primary fw-semibold">{quiz.difficulty}</span>
                    </div>
                    <h3 className="h6 fw-bold mb-2">{quiz.title}</h3>
                    <p className="small text-secondary mb-2">{quiz.category}</p>
                    <p className="small text-secondary mb-3">⏱ {quiz.time_limit} mins</p>
                    <button
                      type="button"
                      onClick={() => handleStartQuiz(null, quiz.id)}
                      className="btn btn-primary btn-sm w-100 fw-semibold mt-auto"
                    >
                      Start Quiz
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5 bg-white border-bottom">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
            <div>
              <h2 className="fw-bold mb-1">Ideas Hub</h2>
              <p className="small text-secondary mb-0">
                Where creativity meets constructive feedback
              </p>
            </div>
            <NavLink
              to="/ideas-hub/submit"
              className="btn btn-primary btn-sm px-3"
            >
              Post Your Idea
            </NavLink>
          </div>
          <div className="row g-3 g-lg-4">
            {featuredIdeas.map((idea) => {
              const categoryName = idea.category?.name || idea.category?.category_name || "Idea"
              const authorName = idea.author_id?.name || "Student Contributor"
              const timeLabel = formatRelativeTime(idea.createdAt)
              const titlePreview = truncateText(idea.title || "Untitled idea", 40)
              const ideaImage = getIdeaImageSrc(idea)

              return (
                <div className="col-12 col-md-6 col-lg-4" key={idea._id}>
                  <article
                    className="card border-0 shadow-sm rounded-4 ih-card h-100"
                    onClick={() => handleIdeaOpen(null, idea._id)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="ih-card-hero-wrap">
                      <img
                        src={ideaImage}
                        alt={idea.title || "Idea hero image"}
                        className="ih-card-hero"
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.src = "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80"
                        }}
                      />
                    </div>

                    <div className="card-body p-3 p-lg-4 d-flex flex-column">
                      <div className="mb-2">
                        <span className={`ih-tag ${pickTone(categoryName)}`}>{categoryName}</span>
                      </div>

                      <h2 className="h5 fw-bold mb-2 ih-title">{titlePreview}</h2>

                      <div className="small text-secondary mb-3">{timeLabel}</div>

                      <div className="d-flex align-items-center gap-2 mt-auto">
                        <div className="ih-author-dot"></div>
                        <div>
                          <p className="mb-0 fw-semibold small">{authorName}</p>
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-3">
                        <span className="small text-secondary">{idea.comments_count || 0} Feedback</span>
                      </div>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-5 leaderboard-section text-white border-bottom">
        <div className="container text-center">
          <h2 className="fw-bold mb-1">Top Performers</h2>
          <p className="small text-white-50 mb-5">
            Celebrating excellence and dedication
          </p>
          <div className="row justify-content-center align-items-end g-3 mb-4">
            {topPerformers.length >= 2 && (
              <div className="col-4 col-md-2">
                <div className="podium-box p-3 rank-2">
                  <div className="h4 fw-bold mb-1">2</div>
                  <p className="small mb-0">{topPerformers[1].user_id?.name || "N/A"}</p>
                </div>
              </div>
            )}
            {topPerformers.length >= 1 && (
              <div className="col-4 col-md-2">
                <div className="podium-box p-3 rank-1">
                  <div className="h2 fw-bold mb-1">1</div>
                  <p className="small mb-0">{topPerformers[0].user_id?.name || "N/A"}</p>
                </div>
              </div>
            )}
            {topPerformers.length >= 3 && (
              <div className="col-4 col-md-2">
                <div className="podium-box p-3 rank-3">
                  <div className="h4 fw-bold mb-1">3</div>
                  <p className="small mb-0">{topPerformers[2].user_id?.name || "N/A"}</p>
                </div>
              </div>
            )}
          </div>
          <div className="leaderboard-list mx-auto">
            {topPerformers.slice(3, 5).map((performer, idx) => (
              <div key={idx} className="d-flex justify-content-between align-items-center py-2 px-3 border-top border-white border-opacity-25">
                <span>{performer.rank}. {performer.user_id?.name || "N/A"}</span>
                <span className="small text-white-50">{performer.user_id?.total_points || performer.score || 0} pts</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5 bg-body-tertiary border-bottom">
        <div className="container">
          <h2 className="fw-bold text-center mb-5">Expert Mentor Insights</h2>
          <div className="row g-3">
            {mentors.map((mentor) => (
              <div className="col-12 col-md-6 col-lg-4" key={mentor.id}>
                <div
                  className="card border-0 rounded-4 shadow-sm h-100"
                  onClick={() => handleMentorClick(mentor.id)}
                  style={{ cursor: isAuthenticated() ? "pointer" : "default" }}
                >
                  <div className="card-body">
                    <h3 className="h6 fw-bold mb-1">{mentor.name}</h3>
                    <p className="small text-primary fw-semibold mb-3">
                      {mentor.role}
                    </p>
                    <p className="small text-secondary mb-0">
                      “{mentor.quote}”
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5 bg-body-tertiary border-bottom">
        <div className="container">
          <div className="cta-card text-white text-center rounded-4 py-5 px-3 px-md-5 shadow-lg mx-auto">
            <h2 className="fw-bold mb-3">
              Join Student Sphere and start your learning journey today
            </h2>
            <p className="text-white-50 mb-4">
              Become part of a global community of curious learners and
              innovators.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <NavLink
                to="/register"
                className="btn btn-light text-primary fw-semibold px-4"
              >
                Join as Student
              </NavLink>
              <NavLink
                to="/quiz"
                className="btn btn-outline-light fw-semibold px-4"
              >
                Explore Quizzes
              </NavLink>
            </div>
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  );
}

export default HomePage;
