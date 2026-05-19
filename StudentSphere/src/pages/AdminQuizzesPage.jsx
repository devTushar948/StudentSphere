import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'
import { getQuizzesAll, getCategories } from '../utils/quizApi'

function AdminQuizzesPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [searchTerm, setSearchTerm] = useState('')
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search)
      const statusParam = params.get('status')
      if (statusParam) {
        setStatusFilter(statusParam)
      }
    } catch (error) {
      // Ignore malformed query strings.
    }
  }, [location.search])

  useEffect(() => {
    // load categories for filter
    let mounted = true
    getCategories()
      .then((res) => {
        if (!mounted) return
        if (res && res.categories) setCategories(res.categories)
      })
      .catch(() => {})

    return () => {
      mounted = false
    }
  }, [])

  // prepare categories view: show categories rows with topic counts and total questions
  const categoriesView = useMemo(() => {
    // categories already include quiz_count provided by backend
    return categories.map((c) => ({
      ...c,
      topics: c.quiz_count > 0 ? c.quiz_count : 'No Data',
    }))
  }, [categories])

  // Filter categories by search term (name or description)
  const filteredCategories = useMemo(() => {
    if (!searchTerm) return categoriesView
    const searchLower = searchTerm.toLowerCase()
    return categoriesView.filter((cat) => 
      cat.category_name?.toLowerCase().includes(searchLower) ||
      cat.description?.toLowerCase().includes(searchLower)
    )
  }, [categoriesView, searchTerm])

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
            <NavLink to="/admin/quizzes" className="btn admin-nav-item active">◍ Quizzes</NavLink>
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
          <div className="admin-search-field">
            <svg className="admin-search-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input type="search" className="form-control admin-search" placeholder="Search dashboard..." />
          </div>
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
              <div className="admin-search-field admin-filter-search-field">
                <svg className="admin-search-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input 
                  type="search" 
                  className="form-control admin-users-search" 
                  placeholder="Search quizzes by name, category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="form-select admin-filter-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option>All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.category_name}>{c.category_name}</option>
                ))}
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
            </div>
          </div>

          <div className="card border-0 shadow-sm admin-users-table-card">
            <div className="table-responsive">
              <table className="table mb-0">
                <thead>
                  <tr>
                    <th>Categories</th>
                    <th>Topics (count)</th>
                    <th>Questions (total)</th>
                    <th>Participants</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={6} className="text-center py-4">Loading...</td>
                    </tr>
                  )}

                  {!loading && filteredCategories.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-4">No Data</td>
                    </tr>
                  )}

                  {!loading && filteredCategories.map((cat) => (
                    <CategoryRow
                      key={cat._id}
                      category={cat}
                      onNavigateToCategory={() => navigate(`/admin/quizzes/category/${cat._id}`)}
                    />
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

function CategoryRow({ category, onNavigateToCategory }) {
  // We will lazily fetch quizzes for the category to sum question counts.
  const [questionTotal, setQuestionTotal] = useState(null)
  const [categoryStatus, setCategoryStatus] = useState('No Data')

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const data = await getQuizzesAll(1, 200, { category: category._id })
        const quizzes = data && data.quizzes ? data.quizzes : []
        const total = quizzes.reduce((sum, q) => sum + (q.total_questions || 0), 0)
        const hasActiveQuiz = quizzes.some((quiz) => `${quiz.status_or_badge || ''}`.toLowerCase() === 'active')
        if (!mounted) return
        setQuestionTotal(total)
        setCategoryStatus(quizzes.length === 0 ? 'No Data' : hasActiveQuiz ? 'Active' : 'Inactive')
      } catch (err) {
        if (!mounted) return
        setQuestionTotal('No Data')
        setCategoryStatus('No Data')
      }
    }

    load()
    return () => {
      mounted = false
    }
  }, [category._id])

  return (
    <tr>
      <td>
        <button type="button" className="btn btn-link p-0 text-dark fw-bold text-decoration-none" onClick={onNavigateToCategory}>
          {category.category_name}
        </button>
        <div className="small text-secondary">{category.description}</div>
      </td>
      <td>{category.topics}</td>
      <td>{questionTotal === null ? '—' : questionTotal}</td>
      <td>—</td>
      <td>{categoryStatus === 'No Data' ? 'No Data' : <><span className={`admin-status-dot ${categoryStatus.toLowerCase()}`}>●</span> {categoryStatus}</>}</td>
      <td>
        <NavLink to={`/admin/quizzes/category/${category._id}`} className="btn btn-link p-0 me-2">🔍</NavLink>
      </td>
    </tr>
  )
}

export default AdminQuizzesPage
