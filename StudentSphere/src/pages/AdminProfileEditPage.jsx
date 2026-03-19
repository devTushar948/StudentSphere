import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

function AdminProfileEditPage() {
  const navigate = useNavigate()

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleSave = (event) => {
    event.preventDefault()
    window.alert('Admin profile changes saved successfully.')
    navigate('/admin/profile')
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
          <p className="small text-secondary mb-2">Settings <span className="mx-2">/</span> Profile <span className="mx-2">/</span> Edit</p>
          <h1 className="fw-bold mb-4">Edit Profile</h1>

          <div className="card border-0 shadow-sm admin-edit-card mb-4 admin-profile-photo-card">
            <div className="card-body p-3 p-md-4 d-flex align-items-center justify-content-between gap-3 flex-wrap">
              <div className="d-flex align-items-center gap-3">
                <div className="admin-profile-avatar-frame">
                  <div className="admin-profile-avatar-icon">👤</div>
                </div>
                <div>
                  <p className="h4 fw-bold mb-1">Profile Photo</p>
                  <p className="mb-0 text-secondary">Update your photo to be recognized across the platform.</p>
                </div>
              </div>
              <button type="button" className="btn admin-upload-new-btn">Upload New</button>
            </div>
          </div>

          <form className="card border-0 shadow-sm admin-edit-card" onSubmit={handleSave}>
            <div className="card-body p-3 p-md-4">
              <div className="row g-4">
                <div className="col-12 col-lg-6">
                  <h2 className="h4 fw-bold mb-3">Personal Information</h2>

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">Full Name</label>
                    <input className="form-control admin-edit-input" defaultValue="Alex Johnson" />
                  </div>

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">Email Address</label>
                    <input className="form-control admin-edit-input" defaultValue="alex.j@studentsphere.edu" />
                  </div>

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">Phone Number</label>
                    <input className="form-control admin-edit-input" defaultValue="+1 (555) 012-3456" />
                  </div>

                  <div>
                    <label className="form-label admin-edit-label">Location</label>
                    <input className="form-control admin-edit-input" defaultValue="San Francisco, CA" />
                  </div>
                </div>

                <div className="col-12 col-lg-6">
                  <h2 className="h4 fw-bold mb-3">Bio</h2>
                  <div className="mb-3">
                    <label className="form-label admin-edit-label">About You</label>
                    <textarea
                      className="form-control admin-edit-input admin-profile-bio"
                      defaultValue="Senior Student Affairs Administrator with over 8 years of experience in higher education management. Passionate about student success and campus engagement."
                    />
                  </div>

                  <h2 className="h4 fw-bold mb-3 mt-4">Social Links</h2>

                  <div className="mb-2">
                    <input className="form-control admin-edit-input" defaultValue="linkedin.com/in/alexjohnson" />
                  </div>
                  <div className="mb-2">
                    <input className="form-control admin-edit-input" defaultValue="twitter.com/alexj_admin" />
                  </div>
                  <div>
                    <input className="form-control admin-edit-input" defaultValue="alexjohnson.me" />
                  </div>
                </div>
              </div>

              <div className="admin-profile-actions d-flex justify-content-end gap-2 mt-4 pt-4">
                <button type="button" className="btn btn-light border px-4" onClick={() => navigate('/admin/profile')}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary px-4">
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </main>
      </section>
    </div>
  )
}

export default AdminProfileEditPage
