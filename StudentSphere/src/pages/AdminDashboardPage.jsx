import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { getToken, markUserLoggedOut } from '../utils/auth'

const statCards = [
  {
    icon: '◈',
    label: 'Total Students',
    value: '12,450',
    trend: '+12.5%',
    tone: 'admin-stat-blue',
  },
  {
    icon: '◍',
    label: 'Total Mentors',
    value: '840',
    trend: '+4.2%',
    tone: 'admin-stat-violet',
  },
  {
    icon: '⌁',
    label: 'Active Quizzes',
    value: '156',
    trend: '-2.1%',
    tone: 'admin-stat-orange',
  },
  {
    icon: '◌',
    label: 'Ideas Submitted',
    value: '3,210',
    trend: '+28%',
    tone: 'admin-stat-green',
  },
]

function AdminDashboardPage() {
  const navigate = useNavigate()
  const [adminName, setAdminName] = useState('Admin')
  const [adminRole, setAdminRole] = useState('Admin')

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
      } catch (error) {
        // Keep fallback identity in case profile request fails.
      }
    }

    fetchAdminProfile()
  }, [])

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  return (
    <div className="admin-dashboard-page">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-brand-wrap">
            <div className="student-brand-icon">✦</div>
            <div>
              <p className="admin-brand-title mb-0">Student Sphere</p>
              <p className="admin-brand-subtitle mb-0">Admin Console</p>
            </div>
          </div>

          <nav className="admin-nav mt-3">
            <NavLink to="/admin/dashboard" className="btn admin-nav-item active">▣ Dashboard</NavLink>
            <NavLink to="/admin/users" className="btn admin-nav-item">◌ Users</NavLink>
            <NavLink to="/admin/quizzes" className="btn admin-nav-item">◍ Quizzes</NavLink>
            <NavLink to="/admin/ideas" className="btn admin-nav-item">◉ Ideas Hub</NavLink>
          </nav>
        </div>

        <div>
          <NavLink to="/admin/profile" className="btn admin-nav-item w-100 mb-3">⚙ Settings</NavLink>
          <div className="admin-user-box">
            <img
              src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80"
              alt={adminName}
              className="admin-user-avatar"
            />
            <div>
              <p className="mb-0 fw-semibold small">{adminName}</p>
              <p className="mb-0 small text-secondary">{adminRole}</p>
            </div>
          </div>
          <button type="button" className="btn btn-outline-danger w-100 mt-2" onClick={handleLogout}>
            Logout
          </button>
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
            {statCards.map((card) => (
              <div className="col-12 col-sm-6 col-xl-3" key={card.label}>
                <div className="card border-0 shadow-sm admin-stat-card h-100">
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
