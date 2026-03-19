import { useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

const usersMap = {
  'alex-rivera': {
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    role: 'Student',
    status: 'Active',
  },
  'sarah-jenkins': {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    role: 'Student',
    status: 'Active',
  },
  'marcus-thorne': {
    name: 'Marcus Thorne',
    email: 'm.thorne@student.com',
    role: 'Student',
    status: 'Pending',
  },
  'eleanor-rigby': {
    name: 'Eleanor Rigby',
    email: 'e.rigby@sphere.admin',
    role: 'Admin',
    status: 'Inactive',
  },
}

function formatSlugName(slug) {
  return (slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function AdminEditUserPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { userId } = useParams()

  const resolvedUser = useMemo(() => {
    const stateUser = location.state?.user
    if (stateUser) {
      return {
        name: stateUser.name,
        email: stateUser.email,
        role: stateUser.role,
        status: stateUser.status,
      }
    }

    return usersMap[userId] || {
      name: formatSlugName(userId) || 'User',
      email: 'user@example.com',
      role: 'Student',
      status: 'Active',
    }
  }, [location.state, userId])

  const [fullName, setFullName] = useState(resolvedUser.name)
  const [email, setEmail] = useState(resolvedUser.email)
  const [role, setRole] = useState(resolvedUser.role)
  const [status, setStatus] = useState(resolvedUser.status)

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleSave = (event) => {
    event.preventDefault()
    window.alert(`User ${fullName} updated successfully.`)
    navigate('/admin/users')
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
            <NavLink to="/admin/users" className="btn admin-nav-item active">◌ Users</NavLink>
            <NavLink to="/admin/quizzes" className="btn admin-nav-item">◍ Quizzes</NavLink>
            <NavLink to="/admin/ideas" className="btn admin-nav-item">◉ Ideas Hub</NavLink>
            <NavLink to="/admin/profile" className="btn admin-nav-item">⚙ Settings</NavLink>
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
          <p className="small text-secondary mb-2">
            <NavLink to="/admin/users" className="text-decoration-none text-primary">User Management</NavLink>
            <span className="mx-2">›</span>
            <span>Edit User</span>
          </p>

          <h1 className="fw-bold mb-3">Edit User</h1>

          <div className="card border-0 shadow-sm admin-edit-card mb-3">
            <div className="card-body p-3 p-md-4">
              <div className="admin-edit-avatar-wrap text-center pb-3 border-bottom mb-3">
                <div className="admin-edit-avatar">◉</div>
                <h2 className="h5 fw-bold mt-2 mb-1">Upload Profile Picture</h2>
                <p className="small text-secondary mb-2">JPG, GIF or PNG. Recommended size 400x400px. Max 800KB.</p>
                <div className="d-flex justify-content-center gap-2">
                  <button type="button" className="btn btn-primary btn-sm px-3">Change Image</button>
                  <button type="button" className="btn btn-light border btn-sm px-3">Remove</button>
                </div>
              </div>

              <form onSubmit={handleSave}>
                <div className="row g-3 mb-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label admin-edit-label">Full Name</label>
                    <input className="form-control admin-edit-input" value={fullName} onChange={(event) => setFullName(event.target.value)} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label admin-edit-label">Email Address</label>
                    <input className="form-control admin-edit-input" value={email} onChange={(event) => setEmail(event.target.value)} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label admin-edit-label">Role</label>
                    <select className="form-select admin-edit-input" value={role} onChange={(event) => setRole(event.target.value)}>
                      <option>Student</option>
                      <option>Mentor</option>
                      <option>Admin</option>
                    </select>
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label admin-edit-label">Status</label>
                    <select className="form-select admin-edit-input" value={status} onChange={(event) => setStatus(event.target.value)}>
                      <option>Active</option>
                      <option>Pending</option>
                      <option>Inactive</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary w-100 mb-2">Save Changes</button>
                <button type="button" className="btn btn-light border w-100" onClick={() => navigate('/admin/users')}>Cancel</button>
              </form>
            </div>
          </div>

          <div className="card border-0 shadow-sm admin-edit-card">
            <div className="card-body p-3 p-md-4">
              <h2 className="h5 fw-bold mb-3">User Activity</h2>
              <div className="d-grid gap-2">
                <div className="admin-activity-item">
                  <div>
                    <p className="mb-0 fw-semibold small">Last Login</p>
                    <p className="mb-0 small text-secondary">October 24, 2023 at 2:45 PM</p>
                  </div>
                  <span className="small text-secondary">2h ago</span>
                </div>
                <div className="admin-activity-item">
                  <div>
                    <p className="mb-0 fw-semibold small">Profile Updated</p>
                    <p className="mb-0 small text-secondary">Updated email address from legacy domain</p>
                  </div>
                  <span className="small text-secondary">1d ago</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminEditUserPage
