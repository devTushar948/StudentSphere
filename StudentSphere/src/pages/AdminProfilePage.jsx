import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

function AdminProfilePage() {
  const navigate = useNavigate()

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
            <NavLink to="/admin/dashboard" className="btn admin-nav-item">▣ Dashboard</NavLink>
            <NavLink to="/admin/users" className="btn admin-nav-item">◌ Users</NavLink>
            <NavLink to="/admin/quizzes" className="btn admin-nav-item">◍ Quizzes</NavLink>
            <NavLink to="/admin/ideas" className="btn admin-nav-item">◉ Ideas Hub</NavLink>
            <NavLink to="/admin/profile" className="btn admin-nav-item active">⚙ Settings</NavLink>
          </nav>
        </div>

        <div>
          <button type="button" className="btn admin-nav-item w-100 mb-3">◔ Support</button>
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

          <div className="card border-0 shadow-sm admin-edit-card admin-profile-view-card">
            <div className="card-body p-3 p-md-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="admin-profile-avatar-frame">
                    <div className="admin-profile-avatar-icon">👤</div>
                  </div>
                  <div>
                    <h2 className="h4 fw-bold mb-1">Alex Johnson</h2>
                    <p className="mb-0 text-secondary">Senior Student Affairs Administrator</p>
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
                    <p className="mb-0 fw-semibold">alex.j@studentsphere.edu</p>
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="admin-profile-info-item">
                    <p className="mb-1 small text-secondary">Phone Number</p>
                    <p className="mb-0 fw-semibold">+1 (555) 012-3456</p>
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="admin-profile-info-item">
                    <p className="mb-1 small text-secondary">Location</p>
                    <p className="mb-0 fw-semibold">San Francisco, CA</p>
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="admin-profile-info-item">
                    <p className="mb-1 small text-secondary">Website</p>
                    <p className="mb-0 fw-semibold">alexjohnson.me</p>
                  </div>
                </div>
                <div className="col-12">
                  <div className="admin-profile-info-item">
                    <p className="mb-1 small text-secondary">About</p>
                    <p className="mb-0 fw-semibold">Senior Student Affairs Administrator with over 8 years of experience in higher education management. Passionate about student success and campus engagement.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminProfilePage
