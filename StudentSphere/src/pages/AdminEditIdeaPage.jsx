import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'
import { deleteIdea, getIdeaById, getIdeaCategories, updateIdea } from '../utils/ideaApi'

function formatIdeaFromSlug(slug) {
  return (slug || '')
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function AdminEditIdeaPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { ideaId } = useParams()

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [ideaTitle, setIdeaTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('Draft')
  const [tags, setTags] = useState('')

  const fallbackIdea = useMemo(() => {
    return {
      title: formatIdeaFromSlug(ideaId) || 'New Idea',
      category: 'Education Tech',
      description: 'Describe the idea details and goals for community review.',
    }
  }, [ideaId])

  useEffect(() => {
    let mounted = true

    const loadData = async () => {
      setLoading(true)
      setError('')
      try {
        const [ideaResponse, categoriesResponse] = await Promise.all([
          getIdeaById(ideaId).catch(() => null),
          getIdeaCategories().catch(() => null),
        ])

        if (!mounted) return

        const idea = ideaResponse?.idea || location.state?.idea || fallbackIdea
        const categoryList = categoriesResponse?.categories || []
        setCategories(categoryList)
        setIdeaTitle(idea.title || '')
        setDescription(idea.description || '')
        setStatus(idea.status || 'Draft')
        setTags(Array.isArray(idea.tags) ? idea.tags.join(', ') : '')

        const matchedCategory = categoryList.find((item) => item.name === idea.category?.name || item.name === idea.category)
        const resolvedCategoryId = idea.category?._id || idea.category || matchedCategory?._id || ''
        setCategoryId(resolvedCategoryId)

        if (!resolvedCategoryId && categoryList[0]?._id) {
          setCategoryId(categoryList[0]._id)
        }
      } catch (loadError) {
        if (!mounted) return
        setError('Failed to load idea')
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      mounted = false
    }
  }, [ideaId, location.state?.idea, fallbackIdea])

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await updateIdea(ideaId, {
        title: ideaTitle,
        category: categoryId,
        description,
        status,
        tags,
      })
      navigate('/admin/ideas')
    } catch (saveError) {
      setError('Failed to update idea')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this idea? This action cannot be undone.')) return

    setDeleting(true)
    setError('')

    try {
      await deleteIdea(ideaId)
      navigate('/admin/ideas')
    } catch (deleteError) {
      setError('Failed to delete idea')
    } finally {
      setDeleting(false)
    }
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
            <input type="search" className="form-control admin-search" placeholder="Search dashboard..." />
          </div>
          <div className="d-flex align-items-center gap-2">
            <button type="button" className="btn admin-icon-btn" aria-label="Notifications">🔔</button>
            <button type="button" className="btn admin-icon-btn" aria-label="Settings">⚙</button>
            <div className="profile-dot" aria-hidden="true"></div>
          </div>
        </header>

        <main className="admin-content p-4">
          <p className="small text-secondary mb-2">
            <NavLink to="/admin/ideas" className="text-decoration-none text-primary">Ideas Hub</NavLink>
            <span className="mx-2">›</span>
            <span>Edit Idea</span>
          </p>

          <h1 className="fw-bold mb-1">Edit Idea</h1>
          <p className="text-secondary mb-4">Update your idea details and goals for the community to see.</p>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="card border-0 shadow-sm admin-edit-card admin-edit-idea-card">
            <div className="card-body p-3 p-md-4">
              <form onSubmit={handleSave}>
                <div className="mb-3">
                  <label className="form-label admin-edit-label">Idea Title</label>
                  <input
                    className="form-control admin-edit-input"
                    value={ideaTitle}
                    onChange={(event) => setIdeaTitle(event.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label admin-edit-label">Category</label>
                  <select
                    className="form-select admin-edit-input"
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                    disabled={loading}
                  >
                    {!categoryId && <option value="">Select category</option>}
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>{category.name}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label admin-edit-label">Description</label>
                  <div className="admin-editor-toolbar">
                    <button type="button" className="btn btn-sm">B</button>
                    <button type="button" className="btn btn-sm">I</button>
                    <button type="button" className="btn btn-sm">U</button>
                    <button type="button" className="btn btn-sm">🔗</button>
                    <button type="button" className="btn btn-sm">🖼</button>
                  </div>
                  <textarea
                    className="form-control admin-edit-idea-textarea"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label admin-edit-label">Status</label>
                  <select
                    className="form-select admin-edit-input"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    disabled={loading}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label admin-edit-label">Media</label>
                  <div className="admin-idea-upload-box text-center">
                    <div className="admin-idea-upload-icon">☁</div>
                    <p className="mb-1 small text-secondary">Drag and drop images here,</p>
                    <p className="mb-2 small text-secondary">or</p>
                    <button type="button" className="btn btn-light border btn-sm px-3">Upload Images</button>
                  </div>
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    <img
                      src="https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=320&q=80"
                      alt="Idea visual"
                      className="admin-idea-thumb"
                    />
                    <div className="admin-idea-thumb admin-idea-thumb-empty">＋</div>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 flex-wrap">
                  <button
                    type="button"
                    className="btn btn-light border px-4"
                    onClick={handleDelete}
                    disabled={loading || deleting}
                  >
                    {deleting ? 'Deleting...' : 'Delete'}
                  </button>
                  <button type="button" className="btn btn-light border px-4" onClick={() => navigate('/admin/ideas')} disabled={saving || deleting}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary px-4" disabled={loading || saving || deleting}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminEditIdeaPage
