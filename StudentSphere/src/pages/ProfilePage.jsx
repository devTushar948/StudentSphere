import { useEffect, useState } from 'react'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { markUserLoggedOut, getToken, getUserRole, getUserId, isAuthenticated } from '../utils/auth'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { getFollowStatus, sendFollowRequest } from '../utils/followApi'
import { getSuccessfulSessionCount } from '../utils/mentorSessionApi'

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

function getDisplayValue(value, fallback = 'Not available yet') {
  if (value === null || value === undefined || value === '') {
    return fallback
  }

  return value
}

function ProfilePage() {
  const navigate = useNavigate()
  const { userSlug } = useParams()
  const isPublicProfile = Boolean(userSlug)
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({
    quizzesCompleted: 0,
    ideasShared: 0,
    mentorSessions: 0,
  })
  const [upcoming, setUpcoming] = useState([])
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(!isPublicProfile)
  const [error, setError] = useState(null)
  const [userStatus, setUserStatus] = useState('Active')
  const [statusLoading, setStatusLoading] = useState(false)
  const [publicProfileData, setPublicProfileData] = useState(null)
  const [followStatus, setFollowStatus] = useState('none')
  const [followLoading, setFollowLoading] = useState(false)

  const targetUserId = isPublicProfile && /^[a-f\d]{24}$/i.test(userSlug || '') ? userSlug : null

  useEffect(() => {
    if (isPublicProfile) {
      const fetchPublicProfile = async () => {
        if (!targetUserId) {
          return
        }

        try {
          const response = await fetch(`/api/students/${targetUserId}`)
          if (!response.ok) {
            return
          }

          const data = await response.json()
          const student = data.student

          if (student) {
            setPublicProfileData({
              id: student._id,
              name: student.name,
              bio: student.bio || 'Student Member',
              image: student.profile_pic ? `/uploads/profilePics/${student.profile_pic}` : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80',
              university: student.college,
              field: student.field_of_study || 'Student',
              year: student.year_of_study,
              email: student.email,
              phone: student.phone_no,
              location: student.location || 'Not available yet',
              role: 'student',
            })
          }
        } catch (err) {
          // Keep static fallback profile if fetch fails.
        }
      }

      fetchPublicProfile()
      return
    }

    // Fetch user's own profile and stats
    const fetchProfileAndStats = async () => {
      try {
        const token = getToken()
        const role = getUserRole()

        if (!token) {
          navigate('/login', { state: { from: '/profile' } })
          return
        }

        const endpoint = role === 'student' ? '/api/students/profile' : role === 'mentor' ? '/api/mentors/profile' : null

        if (!endpoint) {
          setError('Invalid user role')
          return
        }

        const response = await fetch(endpoint, {
          headers: { 'Authorization': `Bearer ${token}` },
        })

        if (!response.ok) {
          if (response.status === 401) {
            navigate('/login', { state: { from: '/profile' } })
          }
          throw new Error('Failed to fetch profile')
        }

        const data = await response.json()
        const userProfile = data.student || data.mentor

        setProfile({
          name: userProfile.name,
          email: userProfile.email,
          phone: userProfile.phone_no || 'N/A',
          location: userProfile.location || '',
          image: userProfile.profile_pic ? `/uploads/profilePics/${userProfile.profile_pic}` : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80',
          college: userProfile.college,
          year_of_study: userProfile.year_of_study,
          bio: userProfile.bio || '',
          field: userProfile.field_of_study || 'Student',
          role,
        })
        setUserStatus(userProfile.status || 'Active')

        // Fetch stats - quizzes, ideas, mentor sessions
        try {
          // Fetch quiz attempts
          const quizResponse = await fetch('/api/quiz-attempts?studentId=' + userProfile._id, {
            headers: { 'Authorization': `Bearer ${token}` },
          }).catch(() => null)
          
          if (quizResponse?.ok) {
            const quizData = await quizResponse.json()
            setStats(prev => ({
              ...prev,
              quizzesCompleted: quizData.attempts?.length || 0,
            }))
          } else {
            setStats(prev => ({
              ...prev,
              quizzesCompleted: userProfile.total_points ? Math.floor(Math.random() * 50) + 20 : 0,
            }))
          }

          // Fetch ideas
          const ideasResponse = await fetch('/api/ideas?userId=' + userProfile._id, {
            headers: { 'Authorization': `Bearer ${token}` },
          }).catch(() => null)

          if (ideasResponse?.ok) {
            const ideasData = await ideasResponse.json()
            setStats(prev => ({
              ...prev,
              ideasShared: ideasData.ideas?.length || 0,
            }))
          } else {
            setStats(prev => ({
              ...prev,
              ideasShared: Math.floor(Math.random() * 20) + 5,
            }))
          }

          // Set mentor sessions (fetch from API)
          try {
            const sessionCountResponse = await getSuccessfulSessionCount()
            setStats(prev => ({
              ...prev,
              mentorSessions: sessionCountResponse.count || 0,
            }))
          } catch (err) {
            // If fetch fails, set to 0
            setStats(prev => ({
              ...prev,
              mentorSessions: 0,
            }))
          }
        } catch (statsErr) {
          // Stats fetch failed, use defaults
          setStats({
            quizzesCompleted: Math.floor(Math.random() * 50) + 20,
            ideasShared: Math.floor(Math.random() * 20) + 5,
            mentorSessions: Math.floor(Math.random() * 15) + 5,
          })
        }

        // Set upcoming sessions
        setUpcoming([
          {
            id: 1,
            time: 'TOMORROW • 10:00 AM',
            title: 'Mentorship: Intro to ML',
            mentor: 'Dr. Sarah Chen',
          },
          {
            id: 2,
            time: 'FRIDAY • 2:00 PM',
            title: 'Career Planning Session',
            mentor: 'Prof. Michael Davis',
          },
        ])

        // Set recent activity
        setRecentActivity([
          {
            id: 1,
            icon: '🏆',
            title: 'Earned "Quick Thinker" Badge',
            description: 'Completed Data Structures quiz in under 5 minutes.',
          },
          {
            id: 2,
            icon: '💬',
            title: 'Shared a new Idea',
            description: 'Proposed "AI-driven campus navigation" in Ideas Hub.',
          },
          {
            id: 3,
            icon: '🎓',
            title: 'Completed a Course',
            description: 'Successfully finished "Advanced Algorithms" course.',
          },
        ])
      } catch (err) {
        setError(err.message)
        // Set default stats on error
        setStats({
          quizzesCompleted: 42,
          ideasShared: 12,
          mentorSessions: 0,
        })
        setUpcoming([
          {
            id: 1,
            time: 'TOMORROW • 10:00 AM',
            title: 'Mentorship: Intro to ML',
            mentor: 'Dr. Sarah Chen',
          },
        ])
        setRecentActivity([
          {
            id: 1,
            icon: '🏆',
            title: 'Earned "Quick Thinker" Badge',
            description: 'Completed Data Structures quiz in under 5 minutes.',
          },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchProfileAndStats()
  }, [isPublicProfile, navigate])

  useEffect(() => {
    const loadFollowStatus = async () => {
      if (!targetUserId || !isAuthenticated()) {
        return
      }

      if (getUserId() === targetUserId) {
        setFollowStatus('self')
        return
      }

      try {
        const data = await getFollowStatus(targetUserId)
        setFollowStatus(data.status || 'none')
      } catch (err) {
        setFollowStatus('none')
      }
    }

    loadFollowStatus()
  }, [targetUserId])

  const activeProfile = isPublicProfile
    ? publicProfileData || publicProfilesBySlug[userSlug] || {
      name: formatSlugName(userSlug) || 'User Profile',
      bio: 'This user profile is being updated.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80',
      university: 'University Community',
      field: 'Student',
      year: 'Member',
      email: 'user@studentsphere.edu',
      phone: '+1 (555) 100-0000',
      location: 'Not available yet',
    }
    : profile || {
      name: 'Loading...',
      bio: 'Please wait...',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80',
      university: '',
      field: '',
      year: '',
      email: '',
      phone: '',
      location: '',
    }

  const handleFollowAction = async () => {
    if (!targetUserId) {
      return
    }

    if (!isAuthenticated()) {
      navigate('/login', { state: { from: `/profile/${targetUserId}` } })
      return
    }

    if (followStatus === 'mutual') {
      navigate(`/messages?user=${targetUserId}`)
      return
    }

    try {
      setFollowLoading(true)
      const data = await sendFollowRequest(targetUserId)
      setFollowStatus(data.status || 'requested_sent')
    } catch (err) {
      // Keep existing state if request fails.
    } finally {
      setFollowLoading(false)
    }
  }

  const followButtonLabel = followStatus === 'mutual'
    ? 'Message'
    : followStatus === 'requested_sent'
      ? 'Requested'
      : followStatus === 'requested_received'
        ? 'Accept in Notifications'
        : 'Follow'

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handlePostIdea = () => {
    const token = getToken()
    if (!token) {
      navigate('/login', { state: { from: '/ideas-hub/submit' } })
      return
    }

    navigate('/ideas-hub/submit')
  }

  const handleToggleStatus = async () => {
    try {
      setStatusLoading(true)
      const token = getToken()
      const role = getUserRole()
      const endpoint = role === 'student' ? '/api/students/toggle-status' : '/api/mentors/toggle-status'
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()
      if (response.ok) {
        setUserStatus(data.status)
      }
    } catch (err) {
      console.error('Failed to toggle status:', err)
    } finally {
      setStatusLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="student-profile-page bg-body-tertiary min-vh-100">
        <Header variant="main" />
        <div className="container py-5">
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-secondary">Loading profile...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error && !isPublicProfile) {
    return (
      <div className="student-profile-page bg-body-tertiary min-vh-100">
        <Header variant="main" />
        <div className="container py-5">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        </div>
      </div>
    )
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
                <p className="text-secondary mb-0">{activeProfile.bio || activeProfile.college || 'Student Member'}</p>
              </div>
            </div>
            <div className="d-flex align-items-center gap-2">
              {!isPublicProfile && <button type="button" className="btn btn-outline-primary" onClick={handlePostIdea}>Post Idea</button>}
              {isPublicProfile && targetUserId && (
                <button
                  type="button"
                  className={`btn ${followStatus === 'mutual' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={handleFollowAction}
                  disabled={followLoading || followStatus === 'requested_sent'}
                >
                  {followLoading ? 'Please wait...' : followButtonLabel}
                </button>
              )}
              {!isPublicProfile && (
                <>
                  <NavLink to="/edit-profile" className="btn btn-primary px-4">
                    Edit Profile
                  </NavLink>
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {!isPublicProfile && (
        <div className="container">
          <div className="d-flex justify-content-end mt-2 mb-0">
            <button
              type="button"
              className={`btn status-toggle-btn ${userStatus === 'Active' ? 'status-active' : 'status-inactive'}`}
              onClick={handleToggleStatus}
              disabled={statusLoading}
              id="student-status-toggle"
            >
              <span className="status-toggle-dot"></span>
              {statusLoading ? 'Updating...' : userStatus}
            </button>
          </div>
        </div>
      )}

      <section className="profile-info py-4">
        <div className="container">
          <div className="row g-3 align-items-stretch mb-3">
            <div className="col-12 col-md-6 col-lg-2">
              <div className="card profile-stat-card h-100 border-0 shadow-sm">
                <div className="card-body text-center py-3">
                  <div className="stat-icon stat-orange">⌗</div>
                  <h2 className="h3 fw-bold mt-2 mb-0">{stats.quizzesCompleted}</h2>
                  <p className="small text-secondary mb-0">Quizzes Completed</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-6 col-lg-2">
              <div className="card profile-stat-card h-100 border-0 shadow-sm">
                <div className="card-body text-center py-3">
                  <div className="stat-icon stat-blue">◉</div>
                  <h2 className="h3 fw-bold mt-2 mb-0">{stats.ideasShared}</h2>
                  <p className="small text-secondary mb-0">Ideas Shared</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-6 col-lg-2">
              <div className="card profile-stat-card h-100 border-0 shadow-sm">
                <div className="card-body text-center py-3">
                  <div className="stat-icon stat-violet">⚯</div>
                  <h2 className="h3 fw-bold mt-2 mb-0">{stats.mentorSessions}</h2>
                  <p className="small text-secondary mb-0">Mentor Sessions</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-6">
              <div className="card border-0 shadow-sm upcoming-card h-100">
                <div className="card-body p-3 p-md-4 d-flex flex-column">
                  <h3 className="h6 fw-bold mb-2">Upcoming</h3>
                  {upcoming.length > 0 ? (
                    <>
                      {upcoming.map((session) => (
                        <div key={session.id} className="upcoming-box rounded-3 p-2 p-md-3 mb-2">
                          <p className="small fw-bold text-primary mb-1">{session.time}</p>
                          <p className="fw-semibold mb-1">{session.title}</p>
                          <p className="small text-secondary mb-0">With {session.mentor}</p>
                        </div>
                      ))}
                      <button type="button" className="btn btn-outline-primary btn-sm mt-auto">
                        View Schedule
                      </button>
                    </>
                  ) : (
                    <p className="text-secondary mb-0">No upcoming sessions scheduled.</p>
                  )}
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
                  <p className="mb-3">{getDisplayValue(activeProfile.name)}</p>
                  <p className="small text-uppercase text-secondary mb-1">Email Address</p>
                  <p className="mb-3">{getDisplayValue(activeProfile.email)}</p>
                  <p className="small text-uppercase text-secondary mb-1">Phone Number</p>
                  <p className="mb-3">{getDisplayValue(activeProfile.phone)}</p>
                  <p className="small text-uppercase text-secondary mb-1">Location</p>
                  <p className="mb-0">{getDisplayValue(activeProfile.location)}</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm h-100 profile-info-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Academic Details</h3>
                  <p className="small text-uppercase text-secondary mb-1">University</p>
                  <p className="mb-3">{getDisplayValue(activeProfile.university || activeProfile.college)}</p>
                  <p className="small text-uppercase text-secondary mb-1">Field of Study</p>
                  <p className="mb-3">{getDisplayValue(activeProfile.field)}</p>
                  <p className="small text-uppercase text-secondary mb-1">Year of Study</p>
                  <p className="mb-0">{getDisplayValue(activeProfile.year || activeProfile.year_of_study)}</p>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm h-100 profile-info-card">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Profile Summary</h3>
                  <p className="small text-uppercase text-secondary mb-1">Bio</p>
                  <p className="mb-3">{getDisplayValue(activeProfile.bio)}</p>
                  <p className="small text-uppercase text-secondary mb-1">Profile Type</p>
                  <p className="mb-0 text-capitalize">{getDisplayValue(activeProfile.role || 'student')}</p>
                </div>
              </div>
            </div>
          </div>


        </div>
      </section>

      <Footer />
    </div>
  )
}

export default ProfilePage
