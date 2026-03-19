import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

const users = [
  {
    id: 'alex-rivera',
    name: 'Alex Rivera',
    joined: 'Joined Jan 12, 2024',
    email: 'alex.rivera@example.com',
    role: 'Student',
    status: 'Active',
    statusTone: 'active',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'sarah-jenkins',
    name: 'Sarah Jenkins',
    joined: 'Joined Dec 05, 2023',
    email: 'sarah.j@mentors.edu',
    role: 'Mentor',
    status: 'Active',
    statusTone: 'active',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'marcus-thorne',
    name: 'Marcus Thorne',
    joined: 'Joined 2 days ago',
    email: 'm.thorne@student.com',
    role: 'Student',
    status: 'Pending',
    statusTone: 'pending',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
  },
  {
    id: 'eleanor-rigby',
    name: 'Eleanor Rigby',
    joined: 'Joined Mar 18, 2023',
    email: 'e.rigby@sphere.admin',
    role: 'Admin',
    status: 'Inactive',
    statusTone: 'inactive',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
  },
]

function AdminUserManagePage() {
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
          <h1 className="fw-bold mb-1">User Management</h1>
          <p className="text-secondary mb-4">View, manage, and audit all platform users in one place.</p>

          <div className="card border-0 shadow-sm admin-filter-card mb-3">
            <div className="card-body p-2 p-md-3 d-flex flex-wrap gap-2">
              <input type="search" className="form-control admin-users-search" placeholder="Search by name, email, or ID..." />
              <select className="form-select admin-filter-select"><option>All Roles</option></select>
              <select className="form-select admin-filter-select"><option>All Status</option></select>
              <button type="button" className="btn btn-light border admin-filter-btn">☰ Filter</button>
            </div>
          </div>

          <div className="card border-0 shadow-sm admin-users-table-card">
            <div className="table-responsive">
              <table className="table mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.email}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img src={user.avatar} alt={user.name} className="admin-table-avatar" />
                          <div>
                            <p className="mb-0 fw-semibold">{user.name}</p>
                            <p className="mb-0 small text-secondary">{user.joined}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-secondary">{user.email}</td>
                      <td><span className={`admin-role-pill role-${user.role.toLowerCase()}`}>{user.role}</span></td>
                      <td><span className={`admin-status-dot ${user.statusTone}`}>●</span> {user.status}</td>
                      <td className="text-secondary">
                        <NavLink
                          to={`/admin/users/${user.id}/edit`}
                          state={{ user }}
                          className="btn btn-link p-0 text-secondary text-decoration-none me-2"
                          aria-label={`Edit ${user.name}`}
                        >
                          ✎
                        </NavLink>
                        <button type="button" className="btn btn-link p-0 text-secondary text-decoration-none" aria-label={`Delete ${user.name}`}>
                          🗑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="admin-table-footer d-flex justify-content-between align-items-center p-3">
              <span className="small text-secondary">Showing 1 to 4 of 124 results</span>
              <div className="d-flex gap-1">
                <button type="button" className="btn btn-light border btn-sm">Previous</button>
                <button type="button" className="btn btn-primary btn-sm px-3">1</button>
                <button type="button" className="btn btn-light border btn-sm px-3">2</button>
                <button type="button" className="btn btn-light border btn-sm px-3">3</button>
                <button type="button" className="btn btn-light border btn-sm">Next</button>
              </div>
            </div>
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminUserManagePage
