import { useMemo } from 'react'
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'

const quizMap = {
  'python-fundamentals': {
    title: 'Data Structures 101',
    description: 'Comprehensive final assessment covering Arrays, Linked Lists, Stacks, Queues, and introductory Trees.',
    category: 'Programming',
    questions: 12,
    participants: '1,204',
  },
  'advanced-calculus-iii': {
    title: 'Advanced Calculus III',
    description: 'Evaluation quiz focused on multivariable differentiation and integration techniques.',
    category: 'Mathematics',
    questions: 10,
    participants: '450',
  },
  'organic-chemistry-midterm': {
    title: 'Organic Chemistry Midterm',
    description: 'Covers nomenclature, reactions, stereochemistry, and mechanism analysis.',
    category: 'Science',
    questions: 15,
    participants: '890',
  },
  'ancient-civilizations': {
    title: 'Ancient Civilizations',
    description: 'History assessment on ancient empires, governance structures, and cultural impact.',
    category: 'History',
    questions: 8,
    participants: '2,140',
  },
}

function formatNameFromSlug(slug) {
  return (slug || '')
    .split('-')
    .filter(Boolean)
    .map((piece) => piece.charAt(0).toUpperCase() + piece.slice(1))
    .join(' ')
}

function AdminEditQuizPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { quizId } = useParams()

  const quiz = useMemo(() => {
    const stateQuiz = location.state?.quiz
    if (stateQuiz) {
      return {
        title: stateQuiz.title,
        description: 'Comprehensive final assessment covering Arrays, Linked Lists, Stacks, Queues, and introductory Trees.',
        category: stateQuiz.category,
        questions: Math.max(4, Number(stateQuiz.questions) || 12),
        participants: stateQuiz.participants,
      }
    }

    return (
      quizMap[quizId] || {
        title: formatNameFromSlug(quizId) || 'Quiz Title',
        description: 'Quiz description and scoring details.',
        category: 'Programming',
        questions: 12,
        participants: '0',
      }
    )
  }, [location.state, quizId])

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleUpdateQuiz = () => {
    window.alert('Quiz updated successfully.')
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
          <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-4">
            <div>
              <h1 className="fw-bold mb-1">Quiz Details</h1>
              <p className="text-secondary mb-0">Update your quiz content, scoring parameters, and access levels.</p>
            </div>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-light border px-4" onClick={() => navigate('/admin/quizzes')}>Cancel</button>
              <button type="button" className="btn btn-primary px-4 admin-create-quiz-btn" onClick={handleUpdateQuiz}>Update Quiz</button>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-xl-8">
              <div className="card border-0 shadow-sm admin-edit-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">General Information</h2>

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">Quiz Title</label>
                    <input className="form-control admin-edit-input" defaultValue={quiz.title} />
                  </div>

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">Description</label>
                    <textarea className="form-control admin-edit-input admin-edit-quiz-description" defaultValue={quiz.description} />
                  </div>

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label admin-edit-label">Time Limit (minutes)</label>
                      <input className="form-control admin-edit-input" defaultValue="45" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label admin-edit-label">Total Attempts</label>
                      <input className="form-control admin-edit-input" defaultValue="2" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                <h2 className="h5 fw-bold mb-0">Quiz Questions ({quiz.questions})</h2>
                <button type="button" className="btn btn-link text-decoration-none fw-semibold p-0">+ Add Question</button>
              </div>

              <div className="card border-0 shadow-sm admin-edit-card mb-3 admin-question-expanded">
                <div className="card-body p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="admin-question-pill">Question 1</span>
                    <button type="button" className="btn btn-link p-0 text-secondary text-decoration-none" aria-label="Delete question">🗑</button>
                  </div>

                  <h3 className="h5 fw-semibold mb-3">What is the time complexity of searching for an element in a balanced Binary Search Tree (BST)?</h3>

                  <div className="d-grid gap-2">
                    <label className="admin-answer-row selected"><input type="radio" name="q1" defaultChecked /> O(log n)</label>
                    <label className="admin-answer-row"><input type="radio" name="q1" /> O(n)</label>
                    <label className="admin-answer-row"><input type="radio" name="q1" /> O(1)</label>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm admin-edit-card mb-2">
                <div className="card-body py-3 d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="admin-question-pill muted">Question 2</span>
                    <span className="text-secondary">Which data structure uses the LIFO principle?</span>
                  </div>
                  <span className="text-secondary">⌄</span>
                </div>
              </div>

              <div className="card border-0 shadow-sm admin-edit-card">
                <div className="card-body py-3 d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="admin-question-pill muted">Question 3</span>
                    <span className="text-secondary">A linked list where the last node points back to the first is calle...</span>
                  </div>
                  <span className="text-secondary">⌄</span>
                </div>
              </div>
            </div>

            <div className="col-12 col-xl-4">
              <div className="card border-0 shadow-sm admin-edit-card mb-3">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold mb-3">Quiz Settings</h2>

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="admin-edit-label mb-0">Passing Score</span>
                    <span className="fw-semibold text-primary">75%</span>
                  </div>
                  <input type="range" className="form-range admin-range" defaultValue="75" />

                  <p className="admin-edit-label mb-2 mt-3">Visibility</p>
                  <button type="button" className="btn w-100 admin-visibility-btn active mb-2">◉ Public</button>
                  <button type="button" className="btn w-100 admin-visibility-btn">○ Private</button>

                  <div className="d-flex justify-content-between align-items-center mt-4 mb-2">
                    <div>
                      <p className="mb-0 fw-semibold">Randomize Questions</p>
                      <p className="mb-0 small text-secondary">Show questions in different order</p>
                    </div>
                    <div className="form-check form-switch mb-0">
                      <input className="form-check-input" type="checkbox" defaultChecked />
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="mb-0 fw-semibold">Show Correct Answers</p>
                      <p className="mb-0 small text-secondary">Reveal answers after submission</p>
                    </div>
                    <div className="form-check form-switch mb-0">
                      <input className="form-check-input" type="checkbox" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card border-0 admin-danger-card">
                <div className="card-body p-3 p-md-4">
                  <p className="text-uppercase fw-bold mb-2 admin-danger-title">Danger Zone</p>
                  <p className="mb-0 small">Deleting this quiz will permanently remove all student progress and historical data.</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminEditQuizPage
