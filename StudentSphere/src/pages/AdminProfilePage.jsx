import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut, getToken, getUserRole } from '../utils/auth'

function AdminProfilePage() {
  const navigate = useNavigate()
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [userStatus, setUserStatus] = useState('Active')
  const [statusLoading, setStatusLoading] = useState(false)

  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        const token = getToken()
        const role = getUserRole()

        if (!token || role !== 'admin') {
          navigate('/login')
          return
        }

        const response = await fetch('/api/admins/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load admin profile')
        }

        const profile = data.admin || {}
        setAdmin({
          name: profile.name || '',
          email: profile.email || '',
          phone: profile.phone_no || '',
          location: profile.location || '',
          website: profile.social_links?.website || '',
          about: profile.bio || '',
          profile_pic: profile.profile_pic || null,
        })
        setUserStatus(profile.status || 'Active')
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchAdminProfile()
  }, [navigate])

  const handleToggleStatus = async () => {
    try {
      setStatusLoading(true)
      const token = getToken()
      const response = await fetch('/api/admins/toggle-status', {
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

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const displayValue = (value) => {
    if (!value || String(value).trim() === '') {
      return 'NO informtion'
    }

    return value
  }

  if (loading) {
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
              <NavLink to="/admin/dashboard" className="btn admin-nav-item">▣ Dashboard</NavLink>
              <NavLink to="/admin/users" className="btn admin-nav-item">◌ Users</NavLink>
              <NavLink to="/admin/quizzes" className="btn admin-nav-item">◍ Quizzes</NavLink>
              <NavLink to="/admin/ideas" className="btn admin-nav-item">◉ Ideas Hub</NavLink>
              <NavLink to="/admin/profile" className="btn admin-nav-item active">⚙ Settings</NavLink>
            </nav>
          </div>
          <div>
            <button type="button" className="btn admin-nav-item w-100 text-danger" onClick={handleLogout}>↪ Logout</button>
          </div>
        </aside>
        <section className="admin-main">
          <header className="admin-topbar">
            <input type="search" className="form-control admin-search" placeholder="Search dashboard..." />
            <div className="d-flex align-items-center gap-2">
              <button type="button" className="btn admin-icon-btn" aria-label="Notifications">🔔</button>
              <button type="button" className="btn admin-icon-btn" aria-label="Settings">⚙</button>
              <div className="profile-dot" aria-hidden="true"></div>
            </div>
          </header>
          <main className="admin-content p-4">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </main>
        </section>
      </div>
    )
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
            <NavLink to="/admin/dashboard" className="btn admin-nav-item">▣ Dashboard</NavLink>
            <NavLink to="/admin/users" className="btn admin-nav-item">◌ Users</NavLink>
            <NavLink to="/admin/quizzes" className="btn admin-nav-item">◍ Quizzes</NavLink>
            <NavLink to="/admin/ideas" className="btn admin-nav-item">◉ Ideas Hub</NavLink>
            <NavLink to="/admin/profile" className="btn admin-nav-item active">⚙ Settings</NavLink>
          </nav>
        </div>

        <div>
          <button type="button" className="btn admin-nav-item w-100 text-danger" onClick={handleLogout}>↪ Logout</button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <input type="search" className="form-control admin-search" placeholder="Search dashboard..." />
          <div className="d-flex align-items-center gap-2">
            <button type="button" className="btn admin-icon-btn" aria-label="Notifications">🔔</button>
            <button type="button" className="btn admin-icon-btn" aria-label="Settings">⚙</button>
            <div className="profile-dot" aria-hidden="true"></div>
          </div>
        </header>

        <main className="admin-content p-4">
          <p className="small text-secondary mb-2">Settings <span className="mx-2">/</span> Profile</p>
          <h1 className="fw-bold mb-4">Admin Profile</h1>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {admin && (
            <div className="card border-0 shadow-sm admin-edit-card admin-profile-view-card" style={{ position: 'relative' }}>
              <div className="card-body p-3 p-md-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <div className="admin-profile-avatar-frame" style={{ overflow: "hidden" }}>
                      {admin.profile_pic ? (
                        <img 
                          src={`/uploads/profilePics/${admin.profile_pic}`} 
                          alt={admin.name} 
                          style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} 
                        />
                      ) : (
                        <div className="admin-profile-avatar-icon">👤</div>
                      )}
                    </div>
                    <div>
                      <h2 className="h4 fw-bold mb-1">{displayValue(admin.name)}</h2>
                      <p className="mb-0 text-secondary">System Administrator</p>
                    </div>
                  </div>
                  <button type="button" className="btn btn-primary px-4" onClick={() => navigate('/admin/profile/edit')}>
                    Edit Profile
                  </button>
                </div>

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <div className="admin-profile-info-item">
                      <p className="mb-1 small text-secondary">Email Address</p>
                      <p className="mb-0 fw-semibold">{displayValue(admin.email)}</p>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="admin-profile-info-item">
                      <p className="mb-1 small text-secondary">Phone Number</p>
                      <p className="mb-0 fw-semibold">{displayValue(admin.phone)}</p>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="admin-profile-info-item">
                      <p className="mb-1 small text-secondary">Location</p>
                      <p className="mb-0 fw-semibold">{displayValue(admin.location)}</p>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="admin-profile-info-item">
                      <p className="mb-1 small text-secondary">Website</p>
                      <p className="mb-0 fw-semibold">{displayValue(admin.website)}</p>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="admin-profile-info-item">
                      <p className="mb-1 small text-secondary">About</p>
                      <p className="mb-0 fw-semibold">{displayValue(admin.about)}</p>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end mt-3">
                  <button
                    type="button"
                    className={`btn status-toggle-btn ${userStatus === 'Active' ? 'status-active' : 'status-inactive'}`}
                    onClick={handleToggleStatus}
                    disabled={statusLoading}
                    id="admin-status-toggle"
                  >
                    <span className="status-toggle-dot"></span>
                    {statusLoading ? 'Updating...' : userStatus}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </section>
    </div>
  )
}

export default AdminProfilePage

