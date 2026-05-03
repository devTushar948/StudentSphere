import { useEffect, useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { useNavigate } from 'react-router-dom'
import { isAuthenticated } from '../utils/auth'

function MentorPage() {
  const navigate = useNavigate()
  const [mentors, setMentors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [currentUserRole, setCurrentUserRole] = useState(null)

  useEffect(() => {
    // Get current user info
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')
    setCurrentUserId(userId)
    setCurrentUserRole(userRole)

    const fetchMentors = async () => {
      try {
        const response = await fetch('/api/mentors?limit=1000')

        if (!response.ok) {
          throw new Error('Failed to fetch mentors')
        }

        const data = await response.json()
        const fetchedMentors = data.mentors || []

        setMentors(
          fetchedMentors.map((mentor) => ({
            id: mentor._id,
            slug: mentor._id,
            name: mentor.name || 'Not available yet',
            role: mentor.current_organization
              ? `${mentor.primary_expertise || 'Mentor'} at ${mentor.current_organization}`
              : mentor.primary_expertise || 'Mentor',
            expertise: mentor.primary_expertise || 'Not available yet',
            students: mentor.studentsMentored ?? null,
            rating: mentor.rating || 'N/A',
            image: mentor.profile_pic
              ? `/uploads/profilePics/${mentor.profile_pic}`
              : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
          }))
        )
      } catch (err) {
        setError(err.message)
        setMentors([])
      } finally {
        setLoading(false)
      }
    }

    fetchMentors()
  }, [])

  const handleViewProfile = (mentorId) => {
    // If current user is a mentor and this is their own profile, redirect to /mentor/me
    if (currentUserRole === 'mentor' && currentUserId === mentorId) {
      navigate('/mentor/me')
    } else {
      // Otherwise, go to the public mentor profile
      navigate(`/mentor/${mentorId}`)
    }
  }

  return (
    <div className="mentor-page bg-body-tertiary">
      <Header variant="main" showSearch searchPlaceholder="Search quizzes..." />

      <section className="py-5 border-bottom">
        <div className="container">
          <div className="text-center mb-4">
            <h1 className="mentor-title fw-bold mb-3">
              Find Your Perfect <span>Mentor</span>
            </h1>
            <p className="text-secondary mb-4 mentor-subtitle mx-auto">
              Connect with industry experts and academic leaders to accelerate your career growth and master new skills.
            </p>

            <div className="mentor-search-wrap d-flex gap-2 justify-content-center mb-3 flex-wrap">
              <input
                type="search"
                className="form-control mentor-search-input"
                placeholder="Search by name, role, or company (e.g. Google Engineer)"
              />
              <button type="button" className="btn btn-primary px-4">
                Search
              </button>
            </div>

            <div className="d-flex gap-2 justify-content-center flex-wrap">
              <button type="button" className="btn btn-light border btn-sm px-4">Expertise</button>
              <button type="button" className="btn btn-light border btn-sm px-4">Availability</button>
              <button type="button" className="btn btn-light border btn-sm px-4">Rating</button>
              <button type="button" className="btn btn-light border btn-sm px-4">More Filters</button>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3 mt-5">
            <h2 className="h3 fw-bold mb-0">Featured Mentors <span className="text-secondary fw-normal">({mentors.length})</span></h2>
            <p className="small text-secondary mb-0">Sort by: <span className="text-primary fw-semibold">Relevance</span></p>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-secondary">Loading mentors...</p>
            </div>
          ) : (
            <div className="row g-3">
            {mentors.map((mentor) => (
              <div className="col-12 col-sm-6 col-xl-3" key={mentor.name}>
                <div className="card h-100 border-0 shadow-sm mentor-card rounded-4 overflow-hidden">
                  <div className="position-relative">
                    <img src={mentor.image} className="card-img-top mentor-photo" alt={mentor.name} />
                    <span className="mentor-rating">⭐ {mentor.rating}</span>
                  </div>
                  <div className="card-body p-3">
                    <h2 className="h5 fw-bold mb-1 mentor-name">{mentor.name}</h2>
                    <p className="text-primary small fw-semibold mb-2">{mentor.role}</p>
                    <p className="text-secondary small mb-3 mentor-expertise">{mentor.expertise}</p>

                    <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                      <p className="small mb-0 text-secondary">
                        <span className="d-block text-uppercase mentor-label">Students</span>
                        <strong className="text-dark">{mentor.students !== null ? `${mentor.students} Mentored` : 'Not available yet'}</strong>
                      </p>
                      <button type="button" onClick={() => handleViewProfile(mentor.slug)} className="btn btn-light border btn-sm px-3 text-primary fw-semibold">View Profile</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            </div>
          )}

          {error && (
            <div className="alert alert-danger mt-3" role="alert">
              {error}
            </div>
          )}

          <div className="d-flex justify-content-center mt-4 gap-1 mentor-pagination">
            <button type="button" className="btn btn-light border btn-sm">‹</button>
            <button type="button" className="btn btn-primary btn-sm px-3">1</button>
            <button type="button" className="btn btn-light border btn-sm px-3">2</button>
            <button type="button" className="btn btn-light border btn-sm px-3">3</button>
            <span className="px-2 text-secondary align-self-center">...</span>
            <button type="button" className="btn btn-light border btn-sm px-3">12</button>
            <button type="button" className="btn btn-light border btn-sm">›</button>
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  )
}

export default MentorPage
