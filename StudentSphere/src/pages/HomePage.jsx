import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { NavLink } from "react-router-dom";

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

const quizCards = [
  {
    icon: "</>",
    title: "Programming",
    slug: "programming",
    count: "45 Active Quizzes",
  },
  {
    icon: "Σ",
    title: "Mathematics",
    slug: "mathematics",
    count: "32 Active Quizzes",
  },
  { icon: "⚗", title: "Science", slug: "science", count: "28 Active Quizzes" },
  {
    icon: "▣",
    title: "Technology",
    slug: "technology",
    count: "50 Active Quizzes",
  },
  {
    icon: "▤",
    title: "General Knowledge",
    slug: "general-knowledge",
    count: "20 Active Quizzes",
  },
];

const ideas = [
  {
    tag: "Sustainability",
    time: "2 hours ago",
    title: "Solar Powered Campus",
    text: "A proposal to install transparent solar panels on all library windows to power nighttime lighting and device charging stations...",
    author: "Alex Rivera",
    comments: 24,
  },
  {
    tag: "EdTech",
    time: "5 hours ago",
    title: "AI Peer Review System",
    text: "Implementing an automated initial screening for student essays that focuses on grammar and structure before peer review begins...",
    author: "Sarah Chen",
    comments: 12,
  },
  {
    tag: "Wellness",
    time: "1 day ago",
    title: "Mindfulness Zones",
    text: "Creating dedicated silent zones in common areas where students can meditate or practice breathing exercises without screens...",
    author: "Liam Smith",
    comments: 56,
  },
];

const mentors = [
  {
    name: "Dr. Robert Vance",
    role: "Data Science Expert",
    quote:
      "The ideas shared in the Sphere are incredibly forward-thinking. I love seeing students apply theoretical knowledge to real-world problems.",
  },
  {
    name: "Emma Thompson",
    role: "Startup Strategist",
    quote:
      "Effective collaboration is the hallmark of modern innovation. Student Sphere provides the perfect incubator for these young minds.",
  },
  {
    name: "Prof. Alan Turing II",
    role: "Computer Architecture",
    quote:
      "Continuous testing via the Quiz Arena ensures that foundational knowledge stays sharp. It is a great habit for any aspiring developer.",
  },
];

function HomePage() {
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
              <div className="col-12 col-sm-6 col-lg" key={quiz.title}>
                <div className="card border-0 rounded-4 shadow-sm h-100">
                  <div className="card-body p-3">
                    <div className="quiz-icon mb-3">{quiz.icon}</div>
                    <h3 className="h6 fw-bold mb-1">{quiz.title}</h3>
                    <p className="small text-secondary mb-3">{quiz.count}</p>
                    <NavLink
                      to={`/quiz/category/${quiz.slug}`}
                      className="btn btn-light border text-primary btn-sm w-100 fw-semibold"
                    >
                      Start Quiz
                    </NavLink>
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
          <div className="row g-3">
            {ideas.map((idea) => (
              <div className="col-12 col-lg-4" key={idea.title}>
                <article className="card border-0 rounded-4 shadow-sm h-100">
                  <div className="card-body">
                    <p className="small mb-2">
                      <span className="idea-tag me-2">{idea.tag}</span>
                      <span className="text-secondary">{idea.time}</span>
                    </p>
                    <h3 className="h5 fw-bold mb-2">{idea.title}</h3>
                    <p className="small text-secondary mb-4">{idea.text}</p>
                    <div className="d-flex justify-content-between small text-secondary">
                      <span>{idea.author}</span>
                      <span>{idea.comments} Feedback</span>
                    </div>
                  </div>
                </article>
              </div>
            ))}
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
            <div className="col-4 col-md-2">
              <div className="podium-box p-3 rank-2">
                <div className="h4 fw-bold mb-1">2</div>
                <p className="small mb-0">Sarah J.</p>
              </div>
            </div>
            <div className="col-4 col-md-2">
              <div className="podium-box p-3 rank-1">
                <div className="h2 fw-bold mb-1">1</div>
                <p className="small mb-0">Jason M.</p>
              </div>
            </div>
            <div className="col-4 col-md-2">
              <div className="podium-box p-3 rank-3">
                <div className="h4 fw-bold mb-1">3</div>
                <p className="small mb-0">Maya L.</p>
              </div>
            </div>
          </div>
          <div className="leaderboard-list mx-auto">
            <div className="d-flex justify-content-between align-items-center py-2 px-3 border-top border-white border-opacity-25">
              <span>4. David K.</span>
              <span className="small text-white-50">2,150 pts</span>
            </div>
            <div className="d-flex justify-content-between align-items-center py-2 px-3 border-top border-white border-opacity-25">
              <span>5. Elena G.</span>
              <span className="small text-white-50">2,080 pts</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 bg-body-tertiary border-bottom">
        <div className="container">
          <h2 className="fw-bold text-center mb-5">Expert Mentor Insights</h2>
          <div className="row g-3">
            {mentors.map((mentor) => (
              <div className="col-12 col-md-6 col-lg-4" key={mentor.name}>
                <div className="card border-0 rounded-4 shadow-sm h-100">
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
