import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'
import { deleteIdea, getIdeaCategories, getIdeasAll } from '../utils/ideaApi'

const DEFAULT_PAGE_LIMIT = 100

function AdminIdeasPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [ideas, setIdeas] = useState([])
  const [categories, setCategories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    const loadCategories = async () => {
      try {
        const response = await getIdeaCategories()
        if (!mounted) return
        setCategories(response?.categories || [])
      } catch (loadError) {
        if (!mounted) return
        setCategories([])
      }
    }

    loadCategories()

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search)
      const statusParam = params.get('status')
      if (statusParam) {
        setSelectedStatus(statusParam)
      }
    } catch (error) {
      // Ignore malformed query strings.
    }
  }, [location.search])

  useEffect(() => {
    let mounted = true

    const loadIdeas = async () => {
      setLoading(true)
      setError('')
      try {
        const filters = {}
        if (selectedStatus !== 'all') {
          filters.status = selectedStatus
        }
        if (selectedCategory !== 'all') {
          const matchedCategory = categories.find((category) => category.name === selectedCategory)
          if (matchedCategory) {
            filters.category = matchedCategory._id
          }
        }
        if (searchQuery.trim()) {
          filters.search = searchQuery.trim()
        }

        const response = await getIdeasAll(1, DEFAULT_PAGE_LIMIT, filters)
        if (!mounted) return
        setIdeas(response?.ideas || [])
      } catch (loadError) {
        if (!mounted) return
        setIdeas([])
        setError('Failed to load ideas')
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadIdeas()

    return () => {
      mounted = false
    }
  }, [categories, searchQuery, selectedCategory, selectedStatus])

  const categoryChips = useMemo(() => ([
    { label: 'All Categories', value: 'all' },
    ...categories.map((category) => ({ label: category.name, value: category.name })),
  ]), [categories])

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleEdit = (idea) => {
    navigate(`/admin/ideas/${idea._id}/edit`, { state: { idea } })
  }

  const handleDelete = async (idea) => {
    if (!window.confirm('Delete this idea? This action cannot be undone.')) return

    try {
      await deleteIdea(idea._id)
      setIdeas((prev) => prev.filter((item) => item._id !== idea._id))
    } catch (deleteError) {
      window.alert('Failed to delete idea')
    }
  }

  const formatDate = (value) => {
    if (!value) return '—'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString()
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
            <NavLink to="/admin/ideas" className="btn admin-nav-item active">◉ Ideas Hub</NavLink>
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
            <input
              type="search"
              className="form-control admin-search"
              placeholder="Search dashboard..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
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
              <div className="admin-search-field admin-filter-search-field">
                <svg className="admin-search-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  className="form-control admin-users-search"
                  placeholder="Search by name, email, or ID..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>
              <select
                className="form-select admin-filter-select"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
              >
                {categoryChips.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              <select
                className="form-select admin-filter-select"
                value={selectedStatus}
                onChange={(event) => setSelectedStatus(event.target.value)}
              >
                <option value="all">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
              <button
                type="button"
                className="btn btn-light border admin-filter-btn"
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('all')
                  setSelectedStatus('all')
                }}
              >
                ☰ Filter
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-3">
            {categoryChips.map((category, index) => (
              <button
                type="button"
                key={category.value}
                className={`btn btn-sm rounded-pill ${index === 0 || selectedCategory === category.value ? 'btn-primary' : 'btn-light border'}`}
                onClick={() => setSelectedCategory(category.value)}
              >
                {category.label}
              </button>
            ))}
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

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
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-secondary">Loading ideas...</td>
                    </tr>
                  ) : ideas.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-secondary">No ideas found.</td>
                    </tr>
                  ) : (
                    ideas.map((idea) => {
                      const categoryName = idea.category?.name || idea.category?.category_name || '—'
                      const authorName = idea.author_id?.name || 'Unknown author'
                      return (
                        <tr 
                          key={idea._id} 
                          onClick={() => navigate(`/ideas-hub/${idea._id}`)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td>
                            <p className="mb-0 fw-semibold">{idea.title}</p>
                          </td>
                          <td className="text-secondary">{authorName}</td>
                          <td><span className="admin-role-pill role-admin">{categoryName}</span></td>
                          <td className="text-secondary">{formatDate(idea.createdAt)}</td>
                          <td className="text-secondary">👍 {idea.likes || 0} &nbsp; 💬 {idea.comments_count || 0}</td>
                          <td>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleEdit(idea); }}
                              className="btn btn-sm admin-idea-more-btn me-2"
                              aria-label={`Edit ${idea.title}`}
                            >
                              ⋮
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); handleDelete(idea); }}
                              className="btn btn-sm admin-idea-more-btn text-danger"
                              aria-label={`Delete ${idea.title}`}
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
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminIdeasPage
