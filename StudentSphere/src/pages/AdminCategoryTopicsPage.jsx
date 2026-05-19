import { useEffect, useState } from 'react'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'
import { getQuizzesAll, deleteQuiz } from '../utils/quizApi'

export default function AdminCategoryTopicsPage() {
  const { categoryId } = useParams()
  const navigate = useNavigate()
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setLoading(true)
      try {
        const res = await getQuizzesAll(1, 200, { category: categoryId })
        const items = res && res.quizzes ? res.quizzes : []
        if (!mounted) return
        setQuizzes(items)
      } catch (err) {
        if (!mounted) return
        setError('Failed to load topics')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()
    return () => {
      mounted = false
    }
  }, [categoryId])

  const handleEdit = (quiz) => {
    navigate(`/admin/quizzes/${quiz._id}/edit`, { state: { quiz } })
  }

  const handlePlay = (quiz) => {
    navigate('/quiz/session', { state: { quizId: quiz._id } })
  }

  const handleDelete = async (quizId) => {
    if (!confirm('Delete this quiz?')) return
    try {
      await deleteQuiz(quizId)
      setQuizzes((prev) => prev.filter((q) => q._id !== quizId))
    } catch (err) {
      alert('Delete failed')
    }
  }

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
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
          <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-3">
            <div>
              <h1 className="fw-bold mb-1">Category Topics</h1>
              <p className="text-secondary mb-0">Manage topics within the category.</p>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="card border-0 shadow-sm admin-users-table-card">
            <div className="table-responsive">
              <table className="table mb-0">
                <thead>
                  <tr>
                    <th>Topic</th>
                    <th>Questions</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={4} className="text-center py-4">Loading...</td>
                    </tr>
                  )}

                  {!loading && quizzes.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-4">No Data</td>
                    </tr>
                  )}

                  {!loading && quizzes.map((q) => (
                    <tr key={q._id}>
                      <td>
                        <div className="fw-semibold">{q.quiz_title}</div>
                        <div className="small text-secondary">{q.description}</div>
                      </td>
                      <td>{q.total_questions ?? '—'}</td>
                      <td>{q.status_or_badge || 'Draft'}</td>
                      <td>
                        <button className="btn btn-link p-0 me-2" onClick={() => handleEdit(q)} aria-label="Edit topic">✎</button>
                        <button className="btn btn-link p-0 me-2" onClick={() => handlePlay(q)} aria-label="Play topic">▶</button>
                        <button className="btn btn-link p-0 text-danger" onClick={() => handleDelete(q._id)} aria-label="Delete topic">🗑</button>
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
