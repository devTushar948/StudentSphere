import { useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

const ideasMap = {
  'ai-study-planner': {
    title: 'AI-Powered Student Tutor Network',
    category: 'Education Tech',
    description:
      'This idea focuses on creating a decentralized network of student tutors where AI assists in matching tutors and tutees based on learning styles and schedule compatibility. It aims to reduce the barrier to entry for peer-to-peer learning.',
  },
  'smart-campus-map': {
    title: 'Smart Campus Map',
    category: 'Campus Life',
    description:
      'A dynamic campus map that shows real-time room occupancy and recommends the best study spots based on crowd density, noise levels, and user preferences.',
  },
  'eco-friendly-cafe': {
    title: 'Eco-Friendly Cafe',
    category: 'Sustainability',
    description:
      'A student-run, zero-waste cafe that rewards reusable container usage and integrates with campus points for sustainable purchases.',
  },
  'peer-tutoring-app': {
    title: 'Peer Tutoring App',
    category: 'Education Tech',
    description:
      'A mobile-first platform where students exchange skills and provide tutoring sessions, with verification badges and structured learning pathways.',
  },
}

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

  const resolvedIdea = useMemo(() => {
    const stateIdea = location.state?.idea
    if (stateIdea) {
      return {
        title: stateIdea.title,
        category: stateIdea.category,
        description: stateIdea.subtitle,
      }
    }

    return ideasMap[ideaId] || {
      title: formatIdeaFromSlug(ideaId) || 'New Idea',
      category: 'Education Tech',
      description: 'Describe the idea details and goals for community review.',
    }
  }, [ideaId, location.state])

  const [ideaTitle, setIdeaTitle] = useState(resolvedIdea.title)
  const [category, setCategory] = useState(resolvedIdea.category)
  const [description, setDescription] = useState(resolvedIdea.description)

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleSave = (event) => {
    event.preventDefault()
    window.alert(`Idea \"${ideaTitle}\" saved successfully.`)
    navigate('/admin/ideas')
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
          <p className="small text-secondary mb-2">
            <NavLink to="/admin/ideas" className="text-decoration-none text-primary">Ideas Hub</NavLink>
            <span className="mx-2">›</span>
            <span>Edit Idea</span>
          </p>

          <h1 className="fw-bold mb-1">Edit Idea</h1>
          <p className="text-secondary mb-4">Update your idea details and goals for the community to see.</p>

          <div className="card border-0 shadow-sm admin-edit-card admin-edit-idea-card">
            <div className="card-body p-3 p-md-4">
              <form onSubmit={handleSave}>
                <div className="mb-3">
                  <label className="form-label admin-edit-label">Idea Title</label>
                  <input
                    className="form-control admin-edit-input"
                    value={ideaTitle}
                    onChange={(event) => setIdeaTitle(event.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label admin-edit-label">Category</label>
                  <select
                    className="form-select admin-edit-input"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    <option>Education Tech</option>
                    <option>AI</option>
                    <option>Sustainability</option>
                    <option>Campus Life</option>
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
                  />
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

                <div className="d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-light border px-4" onClick={() => navigate('/admin/ideas')}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary px-4">Save Changes</button>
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
