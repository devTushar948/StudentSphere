import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

function AdminAddQuizPage() {
  const navigate = useNavigate()

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handlePublish = (event) => {
    event.preventDefault()
    window.alert('Quiz published successfully.')
    navigate('/admin/quizzes')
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
          <h1 className="fw-bold mb-1">New Quiz Setup</h1>
          <p className="text-secondary mb-4">Configure your assessment details and add your questions below.</p>

          <form onSubmit={handlePublish}>
            <div className="card border-0 shadow-sm admin-edit-card mb-3">
              <div className="card-body p-3 p-md-4">
                <h2 className="h5 fw-bold mb-3">General Information</h2>

                <div className="mb-3">
                  <label className="form-label admin-edit-label">Quiz Title</label>
                  <input className="form-control admin-edit-input" placeholder="e.g. Introduction to Advanced Calculus" />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-12 col-lg-6">
                    <label className="form-label admin-edit-label">Category</label>
                    <select className="form-select admin-edit-input">
                      <option>Select Category</option>
                      <option>Programming</option>
                      <option>Mathematics</option>
                      <option>Science</option>
                      <option>History</option>
                    </select>
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label admin-edit-label">Difficulty Level</label>
                    <div className="d-flex gap-2 admin-quiz-diff-wrap">
                      <button type="button" className="btn admin-diff-btn">Easy</button>
                      <button type="button" className="btn admin-diff-btn active">Medium</button>
                      <button type="button" className="btn admin-diff-btn">Hard</button>
                    </div>
                  </div>
                </div>

                <div className="mb-3 admin-quiz-time-wrap">
                  <label className="form-label admin-edit-label">Time Limit (minutes)</label>
                  <input className="form-control admin-edit-input" defaultValue="30" />
                </div>

                <div>
                  <label className="form-label admin-edit-label">Description</label>
                  <div className="admin-editor-toolbar">
                    <button type="button" className="btn btn-sm">B</button>
                    <button type="button" className="btn btn-sm">I</button>
                    <button type="button" className="btn btn-sm">☰</button>
                    <button type="button" className="btn btn-sm">🔗</button>
                  </div>
                  <textarea className="form-control admin-edit-idea-textarea" placeholder="Provide instructions or context for the quiz..." />
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
              <h2 className="h5 fw-bold mb-0">Questions</h2>
              <button type="button" className="btn btn-link text-decoration-none fw-semibold p-0">+ Add Multiple Questions</button>
            </div>

            <div className="card border-0 shadow-sm admin-edit-card mb-3">
              <div className="card-body p-3 p-md-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="admin-question-pill">Question 1</span>
                  <button type="button" className="btn btn-link p-0 text-secondary text-decoration-none" aria-label="Delete question">🗑</button>
                </div>

                <div className="mb-3">
                  <label className="form-label admin-edit-label">Question Text</label>
                  <input className="form-control admin-edit-input" defaultValue="What is the result of 2 + 2?" />
                </div>

                <div className="row g-2">
                  <div className="col-12 col-md-6">
                    <div className="admin-option-box"><span>A</span><input className="form-control border-0" defaultValue="Option A" /></div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="admin-option-box"><span>B</span><input className="form-control border-0" defaultValue="Option B" /></div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="admin-option-box"><span>C</span><input className="form-control border-0" defaultValue="Option C" /></div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="admin-option-box"><span>D</span><input className="form-control border-0" defaultValue="Option D" /></div>
                  </div>
                </div>

                <p className="small text-secondary mb-0 mt-2">Select the radio button next to the option that is the correct answer.</p>
              </div>
            </div>

            <button type="button" className="btn w-100 admin-add-question-btn mb-3">＋ Add Question</button>

            <div className="d-flex gap-2">
              <button type="button" className="btn btn-light border flex-grow-1" onClick={() => navigate('/admin/quizzes')}>
                Save as Draft
              </button>
              <button type="submit" className="btn btn-primary flex-grow-1 admin-create-quiz-btn">
                Publish Quiz
              </button>
            </div>
          </form>
        </main>
      </section>
    </div>
  )
}

export default AdminAddQuizPage
