import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

const ideas = [
  {
    id: 'ai-study-planner',
    title: 'AI Study Planner',
    subtitle: 'Personalized learning paths using GPT-4',
    author: 'Alex Chen',
    category: 'AI',
    date: 'Oct 12, 2023',
    likes: 24,
    comments: 8,
    tone: 'role-student',
  },
  {
    id: 'smart-campus-map',
    title: 'Smart Campus Map',
    subtitle: 'Real-time room occupancy & navigation',
    author: 'Sarah Miller',
    category: 'EduTech',
    date: 'Oct 10, 2023',
    likes: 45,
    comments: 12,
    tone: 'role-mentor',
  },
  {
    id: 'eco-friendly-cafe',
    title: 'Eco-Friendly Cafe',
    subtitle: 'Zero-waste student-led coffee shop',
    author: 'Jordan Lee',
    category: 'Green',
    date: 'Oct 08, 2023',
    likes: 31,
    comments: 5,
    tone: 'role-admin',
  },
  {
    id: 'peer-tutoring-app',
    title: 'Peer Tutoring App',
    subtitle: 'Skill-swap platform for undergrads',
    author: 'Maria Garcia',
    category: 'EduTech',
    date: 'Oct 05, 2023',
    likes: 18,
    comments: 3,
    tone: 'role-mentor',
  },
]

function AdminIdeasPage() {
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
            <NavLink to="/admin/ideas" className="btn admin-nav-item active">◉ Ideas Hub</NavLink>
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
          <h1 className="fw-bold mb-1">Ideas Hub</h1>
          <p className="text-secondary mb-4">View, manage, and audit all platform ideas in one place.</p>

          <div className="card border-0 shadow-sm admin-filter-card mb-4">
            <div className="card-body p-2 p-md-3 d-flex flex-wrap gap-2">
              <input type="search" className="form-control admin-users-search" placeholder="Search by name, email, or ID..." />
              <select className="form-select admin-filter-select"><option>All Roles</option></select>
              <select className="form-select admin-filter-select"><option>All Status</option></select>
              <button type="button" className="btn btn-light border admin-filter-btn">☰ Filter</button>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-3">
            <button type="button" className="btn btn-primary btn-sm rounded-pill px-3">All Categories</button>
            <button type="button" className="btn btn-light border btn-sm rounded-pill px-3">Education Tech</button>
            <button type="button" className="btn btn-light border btn-sm rounded-pill px-3">AI</button>
            <button type="button" className="btn btn-light border btn-sm rounded-pill px-3">Sustainability</button>
            <button type="button" className="btn btn-light border btn-sm rounded-pill px-3">Campus Life</button>
          </div>

          <div className="card border-0 shadow-sm admin-users-table-card">
            <div className="table-responsive">
              <table className="table mb-0">
                <thead>
                  <tr>
                    <th>Idea Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Engagement</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {ideas.map((idea) => (
                    <tr key={idea.title}>
                      <td>
                        <p className="mb-0 fw-semibold">{idea.title}</p>
                        <p className="mb-0 small text-secondary">{idea.subtitle}</p>
                      </td>
                      <td className="text-secondary">{idea.author}</td>
                      <td><span className={`admin-role-pill ${idea.tone}`}>{idea.category}</span></td>
                      <td className="text-secondary">{idea.date}</td>
                      <td className="text-secondary">👍 {idea.likes} &nbsp; 💬 {idea.comments}</td>
                      <td>
                        <NavLink
                          to={`/admin/ideas/${idea.id}/edit`}
                          state={{ idea }}
                          className="btn btn-sm admin-idea-more-btn"
                          aria-label={`Edit ${idea.title}`}
                        >
                          ⋮
                        </NavLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminIdeasPage
