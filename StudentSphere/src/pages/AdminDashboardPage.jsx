import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { getToken, markUserLoggedOut } from '../utils/auth'


function AdminDashboardPage() {
  const navigate = useNavigate()
  const [adminName, setAdminName] = useState('Admin')
  const [adminRole, setAdminRole] = useState('Admin')
  const [adminAvatar, setAdminAvatar] = useState("https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80")
  const [stats, setStats] = useState([
    { icon: '◈', label: 'Total Students', value: '...', trend: '', tone: 'admin-stat-blue', key: 'students' },
    { icon: '◍', label: 'Total Mentors', value: '...', trend: '', tone: 'admin-stat-violet', key: 'mentors' },
    { icon: '⌁', label: 'Active Quizzes', value: '...', trend: '', tone: 'admin-stat-orange', key: 'quizzes' },
    { icon: '◌', label: 'Ideas Submitted', value: '...', trend: '', tone: 'admin-stat-green', key: 'ideas' },
  ])
  const [latestActiveQuiz, setLatestActiveQuiz] = useState(null)

  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        const token = getToken()
        if (!token) return

        const response = await fetch('/api/admins/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const data = await response.json()
        if (!response.ok) return

        const profile = data.admin || {}
        setAdminName(profile.name || 'Admin')

        const normalizedRole = profile.role
          ? `${profile.role.charAt(0).toUpperCase()}${profile.role.slice(1)}`
          : 'Admin'
        setAdminRole(normalizedRole)
        
        if (profile.profile_pic) {
          setAdminAvatar(`/uploads/profilePics/${profile.profile_pic}`)
        }
      } catch (error) {
        // Keep fallback identity in case profile request fails.
      }
    }

    const fetchDashboardStats = async () => {
      try {
        const token = getToken()
        if (!token) return

        const response = await fetch('/api/admins/dashboard-stats', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const data = await response.json()
        if (!response.ok) return
        setStats(prevStats => prevStats.map(stat => ({
          ...stat,
          value: data[stat.key]?.value !== undefined ? data[stat.key].value.toLocaleString() : stat.value,
          trend: data[stat.key]?.trend || stat.trend
        })))
        // capture latest active quiz when available
        if (data.quizzes && data.quizzes.latest) {
          setLatestActiveQuiz(data.quizzes.latest)
        }

        if ((data.quizzes?.value ?? 0) === 0) {
          const quizzesResponse = await fetch('/api/quizzes?page=1&limit=1000', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          const quizzesData = await quizzesResponse.json()
          if (quizzesResponse.ok && Array.isArray(quizzesData.quizzes)) {
            const activeQuizzes = quizzesData.quizzes.filter((quiz) => {
              const statusValue = `${quiz.status_or_badge || quiz.status || ''}`.trim().toLowerCase()
              return statusValue === 'active' || statusValue === 'published'
            })

            setStats(prevStats => prevStats.map(stat => (
              stat.key === 'quizzes'
                ? { ...stat, value: String(activeQuizzes.length), trend: stat.trend }
                : stat
            )))

            if (activeQuizzes.length > 0) {
              const latestQuiz = activeQuizzes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
              setLatestActiveQuiz({ _id: latestQuiz._id, title: latestQuiz.quiz_title })
            }
          }
        }
      } catch (error) {
        console.error("Failed to load dashboard stats", error);
      }
    }

    fetchAdminProfile()
    fetchDashboardStats()
  }, [])

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleCardClick = (key) => {
    // Navigate to users list filtered by role when student/mentor cards clicked
    if (key === 'students') {
      navigate('/admin/users?role=Student')
      return
    }
    if (key === 'mentors') {
      navigate('/admin/users?role=Mentor')
      return
    }
    if (key === 'quizzes') {
      navigate('/admin/quizzes?status=Active')
      return
    }
    if (key === 'ideas') {
      navigate('/admin/ideas')
    }
  }
  return (
    <div className="admin-dashboard-page">
      <aside className="admin-sidebar">
        <div>
          <NavLink to="/home" className="admin-brand-wrap text-decoration-none">
            <div className="student-brand-icon">✦</div>
            <div>
              <p className="admin-brand-title mb-0">Student Sphere</p>
              <p className="admin-brand-subtitle mb-0">Admin Console</p>
            </div>
          </NavLink>

          <nav className="admin-nav mt-3">
            <NavLink to="/admin/dashboard" className="btn admin-nav-item active">▣ Dashboard</NavLink>
            <NavLink to="/admin/users" className="btn admin-nav-item">◌ Users</NavLink>
            <NavLink to="/admin/quizzes" className="btn admin-nav-item">◍ Quizzes</NavLink>
            <NavLink to="/admin/ideas" className="btn admin-nav-item">◉ Ideas Hub</NavLink>
          </nav>
        </div>

        <div>
          <NavLink to="/admin/profile" className="btn admin-nav-item w-100 mb-3">⚙ Settings</NavLink>
          <NavLink to="/admin/profile" className="admin-user-box text-decoration-none">
            <img
              src={adminAvatar}
              alt={adminName}
              className="admin-user-avatar"
            />
            <div>
              <p className="mb-0 fw-semibold small">{adminName}</p>
              <p className="mb-0 small text-secondary">{adminRole}</p>
            </div>
          </NavLink>
            <button type="button" className="btn btn-outline-danger w-100 mt-2" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <input type="search" className="form-control admin-search" placeholder="Search students, quizzes or reports..." />
          <div className="d-flex align-items-center gap-2">
            <button type="button" className="btn admin-icon-btn" aria-label="Notifications">🔔</button>
            <button type="button" className="btn btn-primary px-3">+ Create New</button>
          </div>
        </header>

        <main className="admin-content p-4">
          <h1 className="fw-bold mb-1">Dashboard Overview</h1>
          <p className="text-secondary mb-4">Welcome back, {adminName}. Here's what's happening today.</p>

          <div className="row g-3">
            {stats.map((card) => (
              <div className="col-12 col-sm-6 col-xl-3" key={card.label}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => handleCardClick(card.key)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleCardClick(card.key) }}
                  className="card border-0 shadow-sm admin-stat-card h-100"
                  style={{ cursor: 'pointer' }}
                >
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className={`admin-stat-icon ${card.tone}`}>{card.icon}</div>
                      <span className={`admin-trend-chip ${card.trend.startsWith('+') ? 'positive' : 'negative'}`}>{card.trend}</span>
                    </div>
                    <p className="small text-secondary mb-1">{card.label}</p>
                    <p className="h2 fw-bold mb-0">{card.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminDashboardPage
