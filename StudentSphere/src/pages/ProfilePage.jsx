import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

const publicProfilesBySlug = {
  'liam-carter': {
    name: 'Liam Carter',
    bio: 'MSc AI student building inclusive learning systems for neurodivergent students.',
    image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=320&q=80',
    university: 'Stanford University',
    field: 'Artificial Intelligence',
    year: 'Graduate Student',
    email: 'liam.carter@stanford.edu',
    phone: '+1 (555) 214-8073',
  },
  'alex-rivera': {
    name: 'Alex Rivera',
    bio: 'EdTech researcher focused on inclusive AI solutions for student learning.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=320&q=80',
    university: 'Stanford University',
    field: 'Computer Science',
    year: 'Graduate Researcher',
    email: 'alex.rivera@stanford.edu',
    phone: '+1 (555) 201-4421',
  },
  'project-author': {
    name: 'Project Author',
    bio: 'Student researcher sharing innovative campus project ideas.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80',
    university: 'University Community',
    field: 'Innovation Research',
    year: 'Student Contributor',
    email: 'author@studentsphere.edu',
    phone: '+1 (555) 000-0000',
  },
}

function formatSlugName(slug) {
  return (slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function ProfilePage() {
  const navigate = useNavigate()
  const { userSlug } = useParams()
  const isPublicProfile = Boolean(userSlug)

  const activeProfile = isPublicProfile
    ? publicProfilesBySlug[userSlug] || {
      name: formatSlugName(userSlug) || 'User Profile',
      bio: 'This user profile is being updated.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80',
      university: 'University Community',
      field: 'Student',
      year: 'Member',
      email: 'user@studentsphere.edu',
      phone: '+1 (555) 100-0000',
    }
    : {
      name: 'Alex Johnson',
      bio: 'Computer Science student passionate about AI and community building.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80',
      university: 'Stanford University',
      field: 'Computer Science',
      year: 'Junior (Year 3)',
      email: 'alex.j@stanford.edu',
      phone: '+1 (555) 123-4567',
    }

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
                src={activeProfile.image}
                alt={activeProfile.name}
                className="profile-photo"
              />
              <div>
                <h1 className="h2 fw-bold mb-1">{activeProfile.name}</h1>
                <p className="text-secondary mb-0">{activeProfile.bio}</p>
              </div>
            </div>
            {!isPublicProfile && (
              <div className="d-flex align-items-center gap-2">
                <NavLink to="/edit-profile" className="btn btn-primary px-4">
                  Edit Profile
                </NavLink>
                <button type="button" className="btn btn-outline-danger px-4" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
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
                  <p className="mb-3">{activeProfile.name}</p>
                  <p className="small text-uppercase text-secondary mb-1">Email Address</p>
                  <p className="mb-3">{activeProfile.email}</p>
                  <p className="small text-uppercase text-secondary mb-1">Phone Number</p>
                  <p className="mb-0">{activeProfile.phone}</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm h-100 profile-info-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Academic Details</h3>
                  <p className="small text-uppercase text-secondary mb-1">University</p>
                  <p className="mb-3">{activeProfile.university}</p>
                  <p className="small text-uppercase text-secondary mb-1">Field of Study</p>
                  <p className="mb-3">{activeProfile.field}</p>
                  <p className="small text-uppercase text-secondary mb-1">Year of Study</p>
                  <p className="mb-0">{activeProfile.year}</p>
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
