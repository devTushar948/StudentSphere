import { useEffect, useMemo, useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { useNavigate } from 'react-router-dom'
import { isAuthenticated } from '../utils/auth'

const MENTORS_PER_PAGE = 12

function MentorPage() {
  const navigate = useNavigate()
  const [mentorsPage, setMentorsPage] = useState([])
  const [allMentors, setAllMentors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [currentUserRole, setCurrentUserRole] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalMentorsCount, setTotalMentorsCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    // Get current user info
    const userId = localStorage.getItem('userId')
    const userRole = localStorage.getItem('userRole')
    setCurrentUserId(userId)
    setCurrentUserRole(userRole)

    const fetchMentors = async () => {
      try {
        setLoading(true)
        // If searching, fetch all mentors so we can filter client-side
        if (isSearching && searchQuery.trim()) {
          const response = await fetch(`/api/mentors?page=1&limit=10000`)
          if (!response.ok) throw new Error('Failed to fetch mentors')
          const data = await response.json()
          const fetchedMentors = data.mentors || []
          const mapped = fetchedMentors.map((mentor) => ({
            id: mentor._1d,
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
          setAllMentors(mapped)
          setTotalPages(1)
          setTotalMentorsCount(mapped.length)
        } else {
          const response = await fetch(`/api/mentors?page=${currentPage}&limit=${MENTORS_PER_PAGE}`)
          if (!response.ok) throw new Error('Failed to fetch mentors')
          const data = await response.json()
          const fetchedMentors = data.mentors || []
          const mapped = fetchedMentors.map((mentor) => ({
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
          setMentorsPage(mapped)
          const pages = Number(data.pagination?.pages || 1)
          setTotalPages(Math.max(1, pages))
          setTotalMentorsCount(Number(data.pagination?.total || mapped.length))
        }
      } catch (err) {
        setError(err.message)
        setMentorsPage([])
        setAllMentors([])
      } finally {
        setLoading(false)
      }
    }

    fetchMentors()
  }, [currentPage, isSearching, searchQuery])

  const visiblePageNumbers = useMemo(() => {
    if (totalPages <= 4) {
      return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    if (currentPage <= 3) {
      return [1, 2, 3]
    }

    if (currentPage >= totalPages - 1) {
      return [totalPages - 3, totalPages - 2, totalPages - 1]
    }

    return [currentPage - 1, currentPage, currentPage + 1]
  }, [currentPage, totalPages])

  const showLastPageButton = totalPages > 4
  const showEllipsisBeforeLast = showLastPageButton && visiblePageNumbers[visiblePageNumbers.length - 1] < totalPages - 1

  const handleViewProfile = (mentorId) => {
    if (!isAuthenticated()) {
      navigate('/login', {
        state: {
          from: `/mentor/${mentorId}`,
          message: 'Please login to view mentor profiles.',
        },
      })
      return
    }

    // If current user is a mentor and this is their own profile, redirect to /mentor/me
    if (currentUserRole === 'mentor' && currentUserId === mentorId) {
      navigate('/mentor/me')
    } else {
      // Otherwise, go to the public mentor profile
      navigate(`/mentor/${mentorId}`)
    }
  }

  const doSearch = (query) => {
    setSearchQuery(query)
    setIsSearching(Boolean(query && query.trim()))
    setCurrentPage(1)
  }

  const filteredAll = useMemo(() => {
    if (!isSearching || !searchQuery.trim()) return allMentors
    const q = searchQuery.toLowerCase()
    return allMentors.filter((m) => (m.name || '').toLowerCase().includes(q) || (m.role || '').toLowerCase().includes(q))
  }, [allMentors, isSearching, searchQuery])

  const displayedMentors = useMemo(() => {
    if (isSearching) {
      const start = (currentPage - 1) * MENTORS_PER_PAGE
      return filteredAll.slice(start, start + MENTORS_PER_PAGE)
    }
    return mentorsPage
  }, [isSearching, filteredAll, mentorsPage, currentPage])

  useEffect(() => {
    if (isSearching) {
      setTotalPages(Math.max(1, Math.ceil(filteredAll.length / MENTORS_PER_PAGE)))
      setTotalMentorsCount(filteredAll.length)
    }
  }, [isSearching, filteredAll])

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
                value={searchQuery}
                onChange={(e) => doSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3 mt-5">
            <h2 className="h3 fw-bold mb-0">Featured Mentors <span className="text-secondary fw-normal">({totalMentorsCount})</span></h2>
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
            {displayedMentors.map((mentor) => (
              <div className="col-12 col-sm-6 col-xl-3" key={mentor.id || mentor.name}>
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
            <button
              type="button"
              className="btn btn-light border btn-sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              ‹
            </button>

            {visiblePageNumbers.map((pageNumber) => (
              <button
                type="button"
                key={pageNumber}
                className={`btn btn-sm px-3 ${pageNumber === currentPage ? 'btn-primary' : 'btn-light border'}`}
                onClick={() => setCurrentPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}

            {showLastPageButton && (
              <>
                {showEllipsisBeforeLast && (
                  <span className="px-2 text-secondary align-self-center">...</span>
                )}
                <button
                  type="button"
                  className={`btn btn-sm px-3 ${totalPages === currentPage ? 'btn-primary' : 'btn-light border'}`}
                  onClick={() => setCurrentPage(totalPages)}
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              type="button"
              className="btn btn-light border btn-sm"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage >= totalPages}
            >
              ›
            </button>
          </div>
        </div>
      </section>

      <Footer variant="main" />
    </div>
  )
}
export default MentorPage
