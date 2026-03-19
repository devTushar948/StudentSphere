import { NavLink, useNavigate, useParams } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { markUserLoggedOut } from '../utils/auth'

const mentorProfiles = {
  'dr-sarah-jenkins': {
    name: 'Dr. Sarah Jenkins',
    title: 'Senior Software Engineer @ Google',
    subtitle: '8+ Years Experience in scalable systems',
    tags: ['Python', 'System Design', 'Career Coaching', 'React'],
    rating: '4.9',
    reviewsCount: 124,
  },
  'marcus-chen': {
    name: 'Marcus Chen',
    title: 'Lead Product Designer @ Airbnb',
    subtitle: '7+ Years Experience in UX strategy',
    tags: ['UX', 'Product Thinking', 'Design Systems', 'Portfolio'],
    rating: '4.8',
    reviewsCount: 98,
  },
  'aisha-khan': {
    name: 'Aisha Khan',
    title: 'Data Scientist @ Meta',
    subtitle: '6+ Years Experience in machine learning',
    tags: ['Python', 'SQL', 'ML', 'Career Growth'],
    rating: '5.0',
    reviewsCount: 152,
  },
}

const defaultMentor = {
  name: 'Alex Rivera',
  title: 'Senior Software Engineer @ TechCorp',
  subtitle: '8+ Years Experience in scalable systems',
  tags: ['Python', 'System Design', 'Career Coaching', 'React'],
  rating: '4.9',
  reviewsCount: 124,
}

function formatSlugName(slug) {
  if (!slug) return ''
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function MentorProfilePage() {
  const navigate = useNavigate()
  const { mentorSlug } = useParams()

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const mentor = mentorProfiles[mentorSlug] || {
    ...defaultMentor,
    name: formatSlugName(mentorSlug) || defaultMentor.name,
  }

  return (
    <div className="mentor-profile-page bg-body-tertiary min-vh-100 d-flex flex-column">
      <Header variant="main" />

      <main className="py-4 py-md-5 flex-grow-1">
        <div className="container">
          <p className="small text-secondary mb-3">
            <NavLink to="/home" className="text-decoration-none text-secondary">Home</NavLink>
            <span className="mx-2">›</span>
            <NavLink to="/mentor" className="text-decoration-none text-secondary">Mentors</NavLink>
            <span className="mx-2">›</span>
            <span className="text-primary fw-semibold">{mentor.name}</span>
          </p>

          <div className="card border-0 shadow-sm mentor-profile-top-card mb-3">
            <div className="card-body p-3 p-md-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div className="d-flex align-items-center gap-3">
                <div className="mentor-profile-avatar-wrap">
                  <img
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=320&q=80"
                    alt={mentor.name}
                    className="mentor-profile-avatar"
                  />
                  <span className="mentor-online-dot"></span>
                </div>
                <div>
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <h1 className="h2 fw-bold mb-0">{mentor.name}</h1>
                    <span className="mentor-chip">Top Rated Mentor</span>
                  </div>
                  <p className="mb-1 text-secondary">{mentor.title} | {mentor.subtitle}</p>
                  <div className="d-flex flex-wrap gap-2 mentor-tag-list">
                    {mentor.tags.map((tag) => (
                      <span className="mentor-tag" key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="d-flex flex-column align-items-md-end gap-2">
                <button type="button" className="btn btn-primary px-4 mentor-book-btn" onClick={() => navigate(`/mentor/${mentorSlug}/book-session`)}>
                  Book a Session
                </button>
                <button type="button" className="btn btn-outline-danger px-4" onClick={handleLogout}>Logout</button>
                <p className="small text-secondary mb-0">★ {mentor.rating} ({mentor.reviewsCount} reviews)</p>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <div className="card border-0 shadow-sm mentor-profile-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">About Me</h2>
                  <p className="text-secondary mb-3">
                    I am a passionate engineering mentor dedicated to helping students bridge the gap between theory and real-world systems.
                    Over the past 8 years, I have mentored learners from first internship prep to senior-level system design.
                  </p>
                  <p className="text-secondary mb-0">
                    My mentorship style is practical, direct, and project-focused. Whether you need roadmap clarity, interview coaching,
                    or technical depth, I will help you build confidence and measurable progress.
                  </p>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Experience</h2>
                  <div className="mentor-exp-item">
                    <h3 className="h6 fw-bold mb-1">Senior Software Engineer</h3>
                    <p className="small text-primary fw-semibold mb-1">TechCorp · Full-time</p>
                    <p className="small text-secondary mb-2">Jan 2020 - Present · 4 yrs 3 mos</p>
                    <p className="text-secondary small mb-0">
                      Leading distributed backend architecture. Built high-load APIs handling 50k+ requests per second.
                    </p>
                  </div>
                  <div className="mentor-exp-item mt-4">
                    <h3 className="h6 fw-bold mb-1">Software Engineer II</h3>
                    <p className="small text-primary fw-semibold mb-1">Streamly Systems · Full-time</p>
                    <p className="small text-secondary mb-2">Jun 2017 - Dec 2019 · 2 yrs 7 mos</p>
                    <p className="text-secondary small mb-0">
                      Developed React and Node.js services and improved query performance by 30%.
                    </p>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-card">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Education</h2>
                  <h3 className="h6 fw-bold mb-1">B.S in Computer Science</h3>
                  <p className="small text-primary fw-semibold mb-1">Stanford University</p>
                  <p className="small text-secondary mb-0">Graduated 2017 · GPA 3.9/4.0</p>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm mentor-profile-side-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Mentorship Areas</h3>
                  <div className="d-grid gap-2">
                    <div className="mentor-area-box">
                      <p className="mb-1 fw-semibold small">Career Guidance</p>
                      <p className="mb-0 small text-secondary">Resume reviews, interview prep, coding strategy, and career path planning.</p>
                    </div>
                    <div className="mentor-area-box">
                      <p className="mb-1 fw-semibold small">Technical Deep Dives</p>
                      <p className="mb-0 small text-secondary">System design, practical architecture lessons, and clean code reviews.</p>
                    </div>
                    <div className="mentor-area-box">
                      <p className="mb-1 fw-semibold small">Leadership & Strategy</p>
                      <p className="mb-0 small text-secondary">Communication, stakeholder management, and growth into senior roles.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-price-card mb-3">
                <div className="card-body p-3 p-md-4 text-white">
                  <h3 className="h6 fw-bold mb-3">Session Pricing</h3>
                  <div className="d-grid gap-2 small">
                    <div className="d-flex justify-content-between"><span>1:1 Intro Call (30m)</span><strong>$40</strong></div>
                    <div className="d-flex justify-content-between"><span>Standard Session (1h)</span><strong>$75</strong></div>
                    <div className="d-flex justify-content-between"><span>Monthly Retainer</span><strong>$250/mo</strong></div>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-side-card">
                <div className="card-body p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h3 className="h6 fw-bold mb-0">Student Reviews</h3>
                    <button type="button" className="btn btn-link p-0 small text-decoration-none">View All</button>
                  </div>

                  <div className="mb-3">
                    <p className="small text-secondary mb-2">
                      "Alex helped me prep for my Google interview. His system design insight was exactly what I needed."
                    </p>
                    <p className="small fw-semibold mb-0">Sarah Jenkins</p>
                  </div>

                  <div>
                    <p className="small text-secondary mb-2">
                      "Extremely patient and thorough. I learned how to approach problems instead of memorizing answers."
                    </p>
                    <p className="small fw-semibold mb-0">David Chen</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <button type="button" className="btn btn-light border" onClick={() => navigate('/mentor')}>
              ← Back to Mentors
            </button>
          </div>
        </div>
      </main>

      <Footer variant="main" />
    </div>
  )
}

export default MentorProfilePage
