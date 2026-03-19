import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

const quizzes = [
  {
    id: 'python-fundamentals',
    title: 'Python Fundamentals',
    updated: 'Updated 2 days ago',
    category: 'Programming',
    questions: 25,
    participants: '1,204',
    status: 'Active',
    statusTone: 'active',
    icon: '</>',
    iconTone: 'quiz-ico-blue',
  },
  {
    id: 'advanced-calculus-iii',
    title: 'Advanced Calculus III',
    updated: 'Updated 1 week ago',
    category: 'Mathematics',
    questions: 40,
    participants: '450',
    status: 'Draft',
    statusTone: 'draft',
    icon: 'Σ',
    iconTone: 'quiz-ico-orange',
  },
  {
    id: 'organic-chemistry-midterm',
    title: 'Organic Chemistry Midterm',
    updated: 'Updated 3 days ago',
    category: 'Science',
    questions: 15,
    participants: '890',
    status: 'Active',
    statusTone: 'active',
    icon: '⚗',
    iconTone: 'quiz-ico-sky',
  },
  {
    id: 'ancient-civilizations',
    title: 'Ancient Civilizations',
    updated: 'Updated 1 month ago',
    category: 'History',
    questions: 50,
    participants: '2,140',
    status: 'Archived',
    statusTone: 'archived',
    icon: '↺',
    iconTone: 'quiz-ico-slate',
  },
]

function AdminQuizzesPage() {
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
            <NavLink to="/admin/quizzes" className="btn admin-nav-item active">◍ Quizzes</NavLink>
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
          <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-3">
            <div>
              <h1 className="fw-bold mb-1">Quiz Management</h1>
              <p className="text-secondary mb-0">Create, manage, and monitor all student quizzes.</p>
            </div>
            <NavLink to="/admin/quizzes/new" className="btn btn-primary px-3 admin-create-quiz-btn">+ Create New Quiz</NavLink>
          </div>

          <div className="card border-0 shadow-sm admin-filter-card mb-3">
            <div className="card-body p-2 p-md-3 d-flex flex-wrap gap-2">
              <input type="search" className="form-control admin-users-search" placeholder="Search quizzes by name, category..." />
              <select className="form-select admin-filter-select"><option>All Categories</option></select>
              <select className="form-select admin-filter-select"><option>All Status</option></select>
            </div>
          </div>

          <div className="card border-0 shadow-sm admin-users-table-card">
            <div className="table-responsive">
              <table className="table mb-0">
                <thead>
                  <tr>
                    <th>Quiz Name</th>
                    <th>Category</th>
                    <th>Questions</th>
                    <th>Participants</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quizzes.map((quiz) => (
                    <tr key={quiz.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className={`admin-quiz-icon ${quiz.iconTone}`}>{quiz.icon}</div>
                          <div>
                            <p className="mb-0 fw-semibold">{quiz.title}</p>
                            <p className="mb-0 small text-secondary">{quiz.updated}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-secondary">{quiz.category}</td>
                      <td>{quiz.questions}</td>
                      <td>{quiz.participants}</td>
                      <td><span className={`admin-quiz-status ${quiz.statusTone}`}>● {quiz.status}</span></td>
                      <td className="text-secondary">
                        <NavLink
                          to={`/admin/quizzes/${quiz.id}/edit`}
                          state={{ quiz }}
                          className="btn btn-link p-0 text-secondary text-decoration-none me-2"
                          aria-label={`Edit ${quiz.title}`}
                        >
                          ✎
                        </NavLink>
                        <button type="button" className="btn btn-link p-0 text-secondary text-decoration-none" aria-label={`Delete ${quiz.title}`}>
                          🗑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="admin-table-footer d-flex justify-content-between align-items-center p-3">
              <span className="small text-secondary">Showing 1 to 4 of 24 quizzes</span>
              <div className="d-flex gap-1">
                <button type="button" className="btn btn-light border btn-sm px-2">‹</button>
                <button type="button" className="btn btn-primary btn-sm px-3">1</button>
                <button type="button" className="btn btn-light border btn-sm px-3">2</button>
                <button type="button" className="btn btn-light border btn-sm px-3">3</button>
                <button type="button" className="btn btn-light border btn-sm px-2">›</button>
              </div>
            </div>
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminQuizzesPage
