import { useEffect, useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { getToken, markUserLoggedOut } from '../utils/auth'

const ADMIN_USER_OVERRIDES_KEY = 'studentsphere-admin-user-overrides'

function readUserOverrides() {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_USER_OVERRIDES_KEY) || '{}')
  } catch (error) {
    return {}
  }
}

function AdminUserManagePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [users, setUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  // Initialize role filter from URL query (e.g. ?role=Student)
  const [roleFilter, setRoleFilter] = useState(() => {
    try {
      const params = new URLSearchParams(location.search)
      return params.get('role') || 'All Roles'
    } catch (err) {
      return 'All Roles'
    }
  })
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [loading, setLoading] = useState(true)

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Delete ${user.name}? This action cannot be undone.`)) {
      return
    }

    try {
      const token = getToken()
      if (!token) {
        throw new Error('You are not logged in')
      }

      const response = await fetch(`/api/admins/users/${user._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete user')
      }

      setUsers((currentUsers) => currentUsers.filter((currentUser) => currentUser._id !== user._id))
    } catch (error) {
      window.alert(error.message || 'Failed to delete user')
    }
  }

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const token = getToken()
        if (!token) return

        let url = '/api/admins/users'
        const params = new URLSearchParams()
        if (roleFilter !== 'All Roles') {
          params.append('role', roleFilter)
        }
        if (statusFilter !== 'All Status') {
          params.append('status', statusFilter)
        }
        if (params.toString()) {
          url += `?${params.toString()}`
        }

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) throw new Error('Failed to fetch')
        
        const data = await response.json()
        const overrides = readUserOverrides()
        const mergedUsers = (data.users || []).map((user) => {
          const override = overrides[user._id]
          return override ? { ...user, ...override, profile_pic: override.profile_pic ?? user.profile_pic } : user
        })
        setUsers(mergedUsers)
      } catch (error) {
        console.error("Failed to load users", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [roleFilter, statusFilter])

  // Filter users by search term (name, email, or ID)
  const filteredUsers = users.filter((user) => {
    if (!searchTerm) return true
    const searchLower = searchTerm.toLowerCase()
    return (
      user.name?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user._id?.toLowerCase().includes(searchLower)
    )
  })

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
            <NavLink to="/admin/users" className="btn admin-nav-item active">◌ Users</NavLink>
            <NavLink to="/admin/quizzes" className="btn admin-nav-item">◍ Quizzes</NavLink>
            <NavLink to="/admin/ideas" className="btn admin-nav-item">◉ Ideas Hub</NavLink>
            <NavLink to="/admin/profile" className="btn admin-nav-item">⚙ Settings</NavLink>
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
          <h1 className="fw-bold mb-1">User Management</h1>
          <p className="text-secondary mb-4">View, manage, and audit all platform users in one place.</p>

          <div className="card border-0 shadow-sm admin-filter-card mb-3">
            <div className="card-body p-2 p-md-3 d-flex flex-wrap gap-2">
              <input 
                type="search" 
                className="form-control admin-users-search" 
                placeholder="Search by name, email, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select 
                className="form-select admin-filter-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="All Roles">All Roles</option>
                <option value="Admin">Admin</option>
                <option value="Mentor">Mentor</option>
                <option value="Student">Student</option>
              </select>
              <select 
                className="form-select admin-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All Status">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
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
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-secondary">Loading users...</td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-secondary">No users found.</td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const avatarUrl = user.profile_pic ? `/uploads/profilePics/${user.profile_pic}` : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80';
                      const displayRole = user.role ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}` : 'Unknown';
                      const status = user.status || 'Active';
                      const normalizedStatus = status.toLowerCase();
                      const statusTone = normalizedStatus === 'active'
                        ? 'active'
                        : (normalizedStatus === 'inactive' || normalizedStatus === 'suspended' ? 'inactive' : 'pending');

                      return (
                        <tr key={user._id || user.email}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img src={avatarUrl} alt={user.name} className="admin-table-avatar" />
                              <div>
                                <p className="mb-0 fw-semibold">{user.name}</p>
                                <p className="mb-0 small text-secondary">Joined {new Date(user.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                          </td>
                          <td className="text-secondary">{user.email}</td>
                          <td><span className={`admin-role-pill role-${displayRole.toLowerCase()}`}>{displayRole}</span></td>
                          <td><span className={`admin-status-dot ${statusTone}`}>●</span> {status}</td>
                          <td className="text-secondary">
                            <NavLink
                              to={`/admin/users/${user._id}/edit`}
                              state={{ user }}
                              className="btn btn-link p-0 text-secondary text-decoration-none me-2"
                              aria-label={`Edit ${user.name}`}
                            >
                              ✎
                            </NavLink>
                            <button
                              type="button"
                              className="btn btn-link p-0 text-secondary text-decoration-none"
                              aria-label={`Delete ${user.name}`}
                              onClick={() => handleDeleteUser(user)}
                            >
                              🗑
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="admin-table-footer d-flex justify-content-between align-items-center p-3">
              <span className="small text-secondary">Showing {filteredUsers.length} results</span>
            </div>
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminUserManagePage
