import { useEffect, useMemo, useState } from 'react'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { getToken, getUserRole, markUserLoggedOut, getUserId, isAuthenticated } from '../utils/auth'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { getFollowStatus, sendFollowRequest } from '../utils/followApi'

const mentorProfiles = {
  'dr-sarah-jenkins': {
    name: 'Dr. Sarah Jenkins',
    title: 'Senior Software Engineer @ Google',
    subtitle: '8+ Years Experience in scalable systems',
    tags: ['Python', 'System Design', 'Career Coaching', 'React'],
    rating: '4.9',
    reviewsCount: 124,
    about: [
      'I am a passionate engineering mentor dedicated to building scalable web architectures and helping the next generation of developers find their path in tech.',
      'I’ve seen how the right guidance can accelerate a career by years.',
    ],
    experience: [
      {
        title: 'Senior Software Engineer',
        organization: 'TechCorp',
        type: 'Full-time',
        duration: 'Jan 2020 - Present · 4 yrs 3 mos',
        description: 'Leading the core API and infrastructure team. Architecture design for high-load systems handling 50k+ requests per second.',
      },
      {
        title: 'Software Engineer II',
        organization: 'Streamly Systems',
        type: 'Full-time',
        duration: 'Jun 2017 - Dec 2019 · 2 yrs 7 mos',
        description: 'Full-stack development using React and Node.js. Optimized database queries resulting in a 30% performance boost.',
      },
    ],
    education: {
      degree: 'B.S. in Computer Science',
      institute: 'Stanford University',
      note: 'Graduated 2017 · GPA 3.9/4.0',
    },
    mentorshipAreas: [
      {
        title: 'Career Guidance',
        description: 'Resume reviews, interview prep, coding & behavioral, and career path planning.',
      },
      {
        title: 'Technical Deep Dives',
        description: 'System design mock interviews, code reviews, and deep dives into Python/React/Node.js.',
      },
      {
        title: 'Leadership & Strategy',
        description: 'Navigating team dynamics, managing stakeholders, and moving into senior roles.',
      },
    ],
    pricing: [
      { label: '1:1 Intro Call (30m)', price: '$40' },
      { label: 'Standard Session (1h)', price: '$75' },
      { label: 'Monthly Retainer', price: '$250/mo' },
    ],
    reviews: [
      {
        quote: 'Alex helped me prep for my Google interview. His system design insights were exactly what I needed.',
        name: 'Sarah Jenkins',
        role: 'CS Junior @ MIT',
      },
      {
        quote: 'Extremely patient and thorough. He didn’t just give me answers but helped me think through complex problems.',
        name: 'David Chen',
        role: 'Junior Developer @ Startup',
      },
    ],
  },
}

const defaultMentor = {
  name: 'Mentor Profile',
  title: 'Mentor',
  subtitle: 'Not available yet',
  tags: [],
  rating: null,
  reviewsCount: null,
  about: [],
  experience: [],
  education: null,
  mentorshipAreas: [],
  pricing: [],
  reviews: [],
}

function formatSlugName(slug) {
  if (!slug) return ''
  return slug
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

function formatSessionDate(dateValue) {
  if (!dateValue) {
    return 'Not available yet'
  }

  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) {
    return 'Not available yet'
  }

  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function toSessionDateTime(session) {
  if (!session?.session_date) {
    return null
  }

  const dateOnly = new Date(session.session_date)
  if (Number.isNaN(dateOnly.getTime())) {
    return null
  }

  const timeValue = (session.start_time || '').trim()
  const match = timeValue.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)

  if (!match) {
    return new Date(dateOnly.getFullYear(), dateOnly.getMonth(), dateOnly.getDate(), 0, 0, 0)
  }

  let hours = Number(match[1])
  const minutes = Number(match[2])
  const period = match[3].toUpperCase()

  if (period === 'PM' && hours !== 12) {
    hours += 12
  }
  if (period === 'AM' && hours === 12) {
    hours = 0
  }

  return new Date(dateOnly.getFullYear(), dateOnly.getMonth(), dateOnly.getDate(), hours, minutes, 0)
}

function buildMentorProfileModel(mentorData = {}, fallbackName = 'Not available yet') {
  const specialties = Array.isArray(mentorData.specialties)
    ? mentorData.specialties
    : typeof mentorData.specialties === 'string' && mentorData.specialties.trim()
      ? mentorData.specialties.split(',').map((item) => item.trim()).filter(Boolean)
      : []

  const mentorshipAreas = Array.isArray(mentorData.mentorship_areas)
    ? mentorData.mentorship_areas
    : Array.isArray(mentorData.mentorshipAreas)
      ? mentorData.mentorshipAreas
      : []

  const pricing = mentorData.session_pricing || {}

  const education = mentorData.education || (
    mentorData.education_institute || mentorData.education_field_of_study || mentorData.education_status
      ? {
          institute: mentorData.education_institute || '',
          field: mentorData.education_field_of_study || '',
          note: mentorData.education_status || '',
        }
      : null
  )

  const displayTitle = mentorData.professional_title || mentorData.primary_expertise || 'Mentor'
  const displayCompany = mentorData.current_organization || mentorData.company || ''
  const displaySubtitle = mentorData.years_of_experience !== undefined && mentorData.years_of_experience !== null
    ? `${mentorData.years_of_experience}+ Years Experience${displayTitle ? ` in ${displayTitle}` : ''}`
    : 'Not available yet'

  return {
    id: mentorData._id || mentorData.id || null,
    name: mentorData.name || fallbackName,
    title: displayCompany ? `${displayTitle} @ ${displayCompany}` : displayTitle,
    subtitle: displaySubtitle,
    tags: specialties.length > 0 ? specialties : mentorData.primary_expertise ? [mentorData.primary_expertise] : [],
    rating: mentorData.rating || null,
    reviewsCount: mentorData.reviewsCount || null,
    email: mentorData.email || '',
    phone_no: mentorData.phone_no || '',
    professional_title: mentorData.professional_title || '',
    hourly_rate: mentorData.hourly_rate,
    image: mentorData.profile_pic
      ? `/uploads/profilePics/${mentorData.profile_pic}`
      : 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=320&q=80',
    primary_expertise: mentorData.primary_expertise || '',
    years_of_experience: mentorData.years_of_experience,
    current_organization: displayCompany,
    about: mentorData.bio ? [mentorData.bio] : mentorData.about || [],
    experience: mentorData.experience && mentorData.experience.length > 0
      ? mentorData.experience
      : mentorData.experience_description
        ? [{
            title: displayTitle,
            organization: displayCompany || 'Not available yet',
            type: 'Full-time',
            duration: getDisplayValue(mentorData.years_of_experience !== undefined ? `${mentorData.years_of_experience} years` : '', 'Not available yet'),
            description: mentorData.experience_description,
          }]
        : [],
    education,
    mentorshipAreas: mentorshipAreas.map((area) => (
      typeof area === 'string'
        ? { title: area, description: 'Not available yet' }
        : area
    )),
    pricing: [
      { label: '1:1 Intro Call (30m)', price: pricing.intro_call_30m ? `₹${pricing.intro_call_30m}` : 'Not available yet' },
      { label: 'Standard Session (1h)', price: pricing.standard_session_1h ? `₹${pricing.standard_session_1h}` : 'Not available yet' },
      { label: 'Monthly Retainer', price: pricing.monthly_retainer ? `₹${pricing.monthly_retainer}` : 'Not available yet' },
    ],
    session_pricing: pricing,
    specialties,
    reviews: mentorData.reviews || [],
  }
}

function MentorProfilePage() {
  const navigate = useNavigate()
  const { mentorSlug } = useParams()
  const isOwnProfile = !mentorSlug || mentorSlug === 'me' || mentorSlug === 'profile'
  const [mentor, setMentor] = useState(null)
  const [loading, setLoading] = useState(isOwnProfile)
  const [error, setError] = useState(null)
  const [userStatus, setUserStatus] = useState('Active')
  const [statusLoading, setStatusLoading] = useState(false)
  const [bookedSessions, setBookedSessions] = useState([])
  const [bookedSessionsLoading, setBookedSessionsLoading] = useState(false)
  const [followStatus, setFollowStatus] = useState('none')
  const [followLoading, setFollowLoading] = useState(false)

  const upcomingBookedSessions = useMemo(() => {
    const now = new Date()
    const upcoming = []

    bookedSessions.forEach((session) => {
      const sessionDateTime = toSessionDateTime(session)
      if (!sessionDateTime) {
        return
      }

      if (sessionDateTime >= now) {
        upcoming.push(session)
      }
    })

    upcoming.sort((a, b) => {
      const aTime = toSessionDateTime(a)?.getTime() || 0
      const bTime = toSessionDateTime(b)?.getTime() || 0
      return aTime - bTime
    })

    return upcoming
  }, [bookedSessions])

  const fetchMentorBookedSessions = async (mentorId) => {
    if (!mentorId) {
      setBookedSessions([])
      return
    }

    try {
      setBookedSessionsLoading(true)
      const response = await fetch(`/api/mentor-sessions/mentor/${mentorId}/booked?limit=6`)

      if (!response.ok) {
        setBookedSessions([])
        return
      }

      const data = await response.json()
      setBookedSessions(Array.isArray(data.data) ? data.data : [])
    } catch (err) {
      setBookedSessions([])
    } finally {
      setBookedSessionsLoading(false)
    }
  }

  useEffect(() => {
    if (!isOwnProfile) {
      const fetchPublicMentor = async () => {
        try {
          const response = await fetch(`/api/mentors/${mentorSlug}`)

          if (!response.ok) {
            const fallbackProfile = mentorProfiles[mentorSlug] || {
              ...defaultMentor,
              name: formatSlugName(mentorSlug) || defaultMentor.name,
            }

            setMentor(fallbackProfile)
            return
          }

          const data = await response.json()
          const mentorData = data.mentor || {}

          setMentor(buildMentorProfileModel(mentorData, 'Not available yet'))
          await fetchMentorBookedSessions(mentorData._id || mentorSlug)
        } catch (err) {
          setError(err.message)
          const fallbackProfile = mentorProfiles[mentorSlug] || {
            ...defaultMentor,
            name: formatSlugName(mentorSlug) || defaultMentor.name,
          }
          setMentor(fallbackProfile)
          setBookedSessions([])
        } finally {
          setLoading(false)
        }
      }

      fetchPublicMentor()
      return
    }

    const fetchMentorProfile = async () => {
      try {
        const token = getToken()
        const role = getUserRole()

        if (!token || role !== 'mentor') {
          navigate('/login')
          return
        }

        const response = await fetch('/api/mentors/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!response.ok) {
          if (response.status === 401) {
            navigate('/login')
          }
          throw new Error('Failed to fetch mentor profile')
        }

        const data = await response.json()
        const mentorData = data.mentor || {}

        setMentor(buildMentorProfileModel(mentorData, 'Not available yet'))
        setUserStatus(mentorData.status || 'Active')
        await fetchMentorBookedSessions(mentorData._id)
      } catch (err) {
        setError(err.message)
        setBookedSessions([])
      } finally {
        setLoading(false)
      }
    }

    fetchMentorProfile()
  }, [isOwnProfile, mentorSlug, navigate])

  useEffect(() => {
    const loadFollowStatus = async () => {
      if (isOwnProfile || !mentor?.id || !isAuthenticated()) {
        return
      }

      if (getUserId() === mentor.id) {
        setFollowStatus('self')
        return
      }

      try {
        const data = await getFollowStatus(mentor.id)
        setFollowStatus(data.status || 'none')
      } catch (err) {
        setFollowStatus('none')
      }
    }

    loadFollowStatus()
  }, [isOwnProfile, mentor?.id])

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleToggleStatus = async () => {
    try {
      setStatusLoading(true)
      const token = getToken()
      const response = await fetch('/api/mentors/toggle-status', {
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

  const handleFollowAction = async () => {
    if (!mentor?.id) {
      return
    }

    if (!isAuthenticated()) {
      navigate('/login', { state: { from: `/mentor/${mentorSlug}` } })
      return
    }

    if (followStatus === 'mutual') {
      navigate(`/messages?user=${mentor.id}`)
      return
    }

    try {
      setFollowLoading(true)
      const data = await sendFollowRequest(mentor.id)
      setFollowStatus(data.status || 'requested_sent')
    } catch (err) {
      // Keep existing state if request fails.
    } finally {
      setFollowLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="mentor-profile-page bg-body-tertiary min-vh-100 d-flex flex-column">
        <Header variant="main" />
        <div className="container py-5 flex-grow-1">
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-secondary">Loading mentor profile...</p>
          </div>
        </div>
      </div>
    )
  }

  const displayMentor = mentor || defaultMentor
  const displayName = displayMentor.name || 'Not available yet'
  const displayImage = displayMentor.image || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=320&q=80'
  const isVisitor = !isOwnProfile
  const followButtonLabel = followStatus === 'mutual'
    ? 'Message'
    : followStatus === 'requested_sent'
      ? 'Requested'
      : followStatus === 'requested_received'
        ? 'Accept in Notifications'
        : 'Follow'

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
            <span className="text-primary fw-semibold">{displayName}</span>
          </p>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <div className="card border-0 shadow-sm mentor-profile-top-card mb-3">
            <div className="card-body p-3 p-md-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <div className="mentor-profile-avatar-wrap">
                    <img
                      src={displayImage}
                      alt={displayName}
                      className="mentor-profile-avatar"
                    />
                    <span className="mentor-online-dot"></span>
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <h1 className="h2 fw-bold mb-0">{displayName}</h1>
                      {!isVisitor && <span className="mentor-chip">Your Profile</span>}
                      {isVisitor && <span className="mentor-chip">Top Rated Mentor</span>}
                    </div>
                    <p className="mb-1 text-secondary">
                      {getDisplayValue(displayMentor.title)} | {getDisplayValue(displayMentor.subtitle)}
                    </p>
                    <div className="d-flex flex-wrap gap-2 mentor-tag-list">
                      {(displayMentor.tags && displayMentor.tags.length > 0)
                        ? displayMentor.tags.map((tag) => (
                            <span className="mentor-tag" key={tag}>{tag}</span>
                          ))
                        : <span className="text-secondary small">Not available yet</span>}
                    </div>
                  </div>
                </div>

                {isOwnProfile ? (
                  <div className="d-flex align-items-center gap-2">
                    <NavLink to="/mentor/edit-profile" className="btn btn-primary px-4">
                      Edit Profile
                    </NavLink>
                    <button type="button" className="btn btn-outline-danger" onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="d-flex align-items-center gap-2 flex-wrap justify-content-end">
                    <button type="button" className="btn btn-light border rounded-pill btn-sm">↗</button>
                    <button type="button" className="btn btn-light border rounded-pill btn-sm">⋯</button>
                    <span className="small text-secondary">★ {displayMentor.rating || 'N/A'} ({displayMentor.reviewsCount ?? 'N/A'} reviews)</span>
                    <button
                      type="button"
                      className={`btn ${followStatus === 'mutual' ? 'btn-primary' : 'btn-outline-primary'} px-3`}
                      onClick={handleFollowAction}
                      disabled={followLoading || followStatus === 'requested_sent'}
                    >
                      {followLoading ? 'Please wait...' : followButtonLabel}
                    </button>
                    <NavLink to={`/mentor/${mentorSlug}/book-session`} className="btn btn-primary px-4 mentor-book-btn">
                      Book a Session
                    </NavLink>
                  </div>
                )}
              </div>

              {isOwnProfile && (
                <div className="d-flex justify-content-end mt-3">
                  <button
                    type="button"
                    className={`btn status-toggle-btn ${userStatus === 'Active' ? 'status-active' : 'status-inactive'}`}
                    onClick={handleToggleStatus}
                    disabled={statusLoading}
                    id="mentor-status-toggle"
                  >
                    <span className="status-toggle-dot"></span>
                    {statusLoading ? 'Updating...' : userStatus}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-lg-8">
              <div className="card border-0 shadow-sm mentor-profile-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Profile Details</h2>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <p className="small text-uppercase text-secondary mb-1">Full Name</p>
                      <p className="mb-3">{getDisplayValue(displayMentor.name)}</p>
                    </div>
                    <div className="col-12 col-md-6">
                      <p className="small text-uppercase text-secondary mb-1">Email</p>
                      <p className="mb-3">{getDisplayValue(displayMentor.email)}</p>
                    </div>
                    <div className="col-12 col-md-6">
                      <p className="small text-uppercase text-secondary mb-1">Phone Number</p>
                      <p className="mb-3">{getDisplayValue(displayMentor.phone_no)}</p>
                    </div>
                    <div className="col-12 col-md-6">
                      <p className="small text-uppercase text-secondary mb-1">Company</p>
                      <p className="mb-3">{getDisplayValue(displayMentor.current_organization)}</p>
                    </div>
                    <div className="col-12 col-md-6">
                      <p className="small text-uppercase text-secondary mb-1">Professional Title</p>
                      <p className="mb-0">{getDisplayValue(displayMentor.professional_title || displayMentor.primary_expertise)}</p>
                    </div>
                    <div className="col-12 col-md-6">
                      <p className="small text-uppercase text-secondary mb-1">Experience</p>
                      <p className="mb-0">{displayMentor.years_of_experience !== undefined && displayMentor.years_of_experience !== null ? `${displayMentor.years_of_experience} years` : 'Not available yet'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">About Me</h2>
                  {displayMentor.about && displayMentor.about.length > 0 ? (
                    displayMentor.about.map((paragraph) => (
                      <p className="text-secondary mb-3" key={paragraph}>{paragraph}</p>
                    ))
                  ) : (
                    <p className="text-secondary mb-0">Not available yet</p>
                  )}
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Experience</h2>
                  {displayMentor.experience && displayMentor.experience.length > 0 ? (
                    displayMentor.experience.map((item) => (
                      <div className="mentor-exp-item" key={`${item.title}-${item.organization}`}>
                        <h3 className="h6 fw-bold mb-1">{item.title}</h3>
                        <p className="small text-primary fw-semibold mb-1">
                          {item.organization} · {item.type || 'Full-time'}
                        </p>
                        <p className="small text-secondary mb-2">{item.duration || 'Not available yet'}</p>
                        <p className="text-secondary small mb-0">{item.description || 'Not available yet'}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-secondary mb-0">Not available yet</p>
                  )}
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Education</h2>
                  {displayMentor.education ? (
                    <>
                      <h3 className="h6 fw-bold mb-1">{displayMentor.education.degree || displayMentor.education.field || 'Not available yet'}</h3>
                      <p className="small text-primary fw-semibold mb-1">{displayMentor.education.institute || 'Not available yet'}</p>
                      <p className="small text-secondary mb-1">{displayMentor.education.note || displayMentor.education.status || 'Not available yet'}</p>
                      {displayMentor.education.field && (
                        <p className="small text-secondary mb-0">Field of Study: {displayMentor.education.field}</p>
                      )}
                    </>
                  ) : (
                    <p className="text-secondary mb-0">Not available yet</p>
                  )}
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Skills & Specialties</h2>
                  {displayMentor.specialties && displayMentor.specialties.length > 0 ? (
                    <div className="d-flex flex-wrap gap-2">
                      {displayMentor.specialties.map((skill) => (
                        <span className="mentor-tag" key={skill}>{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-secondary mb-0">Not available yet</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm mentor-profile-side-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Session Pricing Summary</h3>
                  <p className="small text-uppercase text-secondary mb-1">Hourly Rate</p>
                  <p className="mb-2">{displayMentor.hourly_rate ? `₹${displayMentor.hourly_rate}` : 'Not available yet'}</p>
                  <p className="small text-uppercase text-secondary mb-1">Intro Call (30m)</p>
                  <p className="mb-2">
                    {displayMentor.session_pricing?.intro_call_30m
                      ? `₹${displayMentor.session_pricing.intro_call_30m}`
                      : 'Not available yet'}
                  </p>
                  <p className="small text-uppercase text-secondary mb-1">Standard Session (1h)</p>
                  <p className="mb-2">
                    {displayMentor.session_pricing?.standard_session_1h
                      ? `₹${displayMentor.session_pricing.standard_session_1h}`
                      : 'Not available yet'}
                  </p>
                  <p className="small text-uppercase text-secondary mb-1">Monthly Retainer</p>
                  <p className="mb-0">
                    {displayMentor.session_pricing?.monthly_retainer
                      ? `₹${displayMentor.session_pricing.monthly_retainer}`
                      : 'Not available yet'}
                  </p>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-side-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Mentorship Areas</h3>
                  <div className="d-grid gap-2">
                    {displayMentor.mentorshipAreas && displayMentor.mentorshipAreas.length > 0 ? (
                      displayMentor.mentorshipAreas.map((area) => (
                        <div className="mentor-area-box" key={area.title}>
                          <p className="mb-1 fw-semibold small">{area.title}</p>
                          <p className="mb-0 small text-secondary">{area.description || 'Not available yet'}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-secondary mb-0">Not available yet</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-side-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h3 className="h6 fw-bold mb-3">Booked Sessions</h3>
                  {bookedSessionsLoading ? (
                    <p className="text-secondary small mb-0">Loading booked sessions...</p>
                  ) : upcomingBookedSessions.length > 0 ? (
                    <div className="d-grid gap-2">
                      {upcomingBookedSessions.map((session) => (
                        <div className="mentor-area-box" key={session._id}>
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <p className="mb-1 fw-semibold small">{formatSessionDate(session.session_date)}</p>
                            <span className="badge bg-light text-secondary">{session.session_status || 'Scheduled'}</span>
                          </div>
                          <p className="mb-1 small text-secondary">
                            {session.start_time || 'Not available yet'} - {session.end_time || 'Not available yet'}
                          </p>
                          <p className="mb-0 small text-secondary">{session.communication_tool || 'Not available yet'}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-secondary mb-0">No upcoming sessions yet</p>
                  )}
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-price-card mb-3">
                <div className="card-body p-3 p-md-4 text-white">
                  <h3 className="h6 fw-bold mb-3">Session Pricing</h3>
                  <div className="d-grid gap-2 small">
                    {displayMentor.pricing && displayMentor.pricing.length > 0 ? (
                      displayMentor.pricing.map((tier) => (
                        <div className="d-flex justify-content-between" key={tier.label}>
                          <span>{tier.label}</span>
                          <strong>{tier.price}</strong>
                        </div>
                      ))
                    ) : (
                      <p className="mb-0 text-white-50">Not available yet</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm mentor-profile-side-card">
                <div className="card-body p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h3 className="h6 fw-bold mb-0">Student Reviews</h3>
                    <button type="button" className="btn btn-link p-0 small text-decoration-none">View All</button>
                  </div>
                  {displayMentor.reviews && displayMentor.reviews.length > 0 ? (
                    displayMentor.reviews.map((review) => (
                      <div className="mb-3" key={`${review.name}-${review.quote}`}>
                        <p className="small text-secondary mb-2">“{review.quote}”</p>
                        <p className="small fw-semibold mb-0">{review.name}</p>
                        <p className="small text-secondary mb-0">{review.role}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-secondary mb-0">Not available yet</p>
                  )}
                </div>
              </div>

              {displayMentor.rating && displayMentor.reviewsCount !== null && (
                <div className="card border-0 shadow-sm mentor-rating-card mb-3 mt-3">
                  <div className="card-body p-3 p-md-4">
                    <div className="d-flex align-items-center gap-3">
                      <div className="mentor-rating-display">
                        <p className="mentor-rating-score mb-0">{displayMentor.rating}</p>
                        <p className="mentor-rating-label mb-0">★★★★★</p>
                      </div>
                      <div>
                        <p className="mb-0 fw-semibold">{displayMentor.rating} out of 5 stars</p>
                        <p className="mb-0 text-secondary small">({displayMentor.reviewsCount} reviews)</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {isVisitor && (
            <div className="mt-4">
              <button type="button" className="btn btn-light border" onClick={() => navigate('/mentor')}>
                ← Back to Mentors
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default MentorProfilePage