import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

function ProfilePage() {
  const navigate = useNavigate()

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  return (
    <div className="student-profile-page bg-body-tertiary">
      <Header variant="main" />

      <section className="profile-top border-bottom py-4">
        <div className="container">
          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div className="d-flex align-items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80"
                alt="Alex Johnson"
                className="profile-photo"
              />
              <div>
                <h1 className="h2 fw-bold mb-1">Alex Johnson</h1>
                <p className="text-secondary mb-0">Computer Science student passionate about AI and community building.</p>
              </div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <NavLink to="/edit-profile" className="btn btn-primary px-4">
                Edit Profile
              </NavLink>
              <button type="button" className="btn btn-outline-danger px-4" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-4">
        <div className="container">
          <div className="row g-3 align-items-stretch mb-3">
            <div className="col-12 col-md-6 col-lg-2">
              <div className="card profile-stat-card h-100 border-0 shadow-sm">
                <div className="card-body text-center py-3">
                  <div className="stat-icon stat-orange">⌗</div>
                  <h2 className="h3 fw-bold mt-2 mb-0">42</h2>
                  <p className="small text-secondary mb-0">Quizzes Completed</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-6 col-lg-2">
              <div className="card profile-stat-card h-100 border-0 shadow-sm">
                <div className="card-body text-center py-3">
                  <div className="stat-icon stat-blue">◉</div>
                  <h2 className="h3 fw-bold mt-2 mb-0">12</h2>
                  <p className="small text-secondary mb-0">Ideas Shared</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-6 col-lg-2">
              <div className="card profile-stat-card h-100 border-0 shadow-sm">
                <div className="card-body text-center py-3">
                  <div className="stat-icon stat-violet">⚯</div>
                  <h2 className="h3 fw-bold mt-2 mb-0">8</h2>
                  <p className="small text-secondary mb-0">Mentor Sessions</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-6">
              <div className="card border-0 shadow-sm upcoming-card h-100">
                <div className="card-body p-3 p-md-4 d-flex flex-column">
                  <h3 className="h6 fw-bold mb-2">Upcoming</h3>
                  <div className="upcoming-box rounded-3 p-2 p-md-3 mb-2">
                    <p className="small fw-bold text-primary mb-1">TOMORROW • 10:00 AM</p>
                    <p className="fw-semibold mb-1">Mentorship: Intro to ML</p>
                    <p className="small text-secondary mb-0">With Dr. Sarah Chen</p>
                  </div>
                  <button type="button" className="btn btn-outline-primary btn-sm mt-auto">
                    View Schedule
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm h-100 profile-info-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Personal Information</h3>
                  <p className="small text-uppercase text-secondary mb-1">Full Name</p>
                  <p className="mb-3">Alex Johnson</p>
                  <p className="small text-uppercase text-secondary mb-1">Email Address</p>
                  <p className="mb-3">alex.j@stanford.edu</p>
                  <p className="small text-uppercase text-secondary mb-1">Phone Number</p>
                  <p className="mb-0">+1 (555) 123-4567</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm h-100 profile-info-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Academic Details</h3>
                  <p className="small text-uppercase text-secondary mb-1">University</p>
                  <p className="mb-3">Stanford University</p>
                  <p className="small text-uppercase text-secondary mb-1">Field of Study</p>
                  <p className="mb-3">Computer Science</p>
                  <p className="small text-uppercase text-secondary mb-1">Year of Study</p>
                  <p className="mb-0">Junior (Year 3)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-12 col-lg-8">
              <div className="card border-0 shadow-sm profile-activity-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Recent Activity</h3>

                  <div className="d-flex gap-3 mb-3">
                    <div className="activity-dot">🏆</div>
                    <div>
                      <p className="mb-1 fw-semibold">Earned "Quick Thinker" Badge</p>
                      <p className="small text-secondary mb-0">Completed Data Structures quiz in under 5 minutes.</p>
                    </div>
                  </div>

                  <div className="d-flex gap-3">
                    <div className="activity-dot">💬</div>
                    <div>
                      <p className="mb-1 fw-semibold">Shared a new Idea</p>
                      <p className="small text-secondary mb-0">Proposed "AI-driven campus navigation" in Ideas Hub.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  )
}

export default ProfilePage
