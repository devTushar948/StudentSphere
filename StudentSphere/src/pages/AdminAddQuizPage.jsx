import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'
import { createQuiz, getCategories, createQuestion } from '../utils/quizApi'

function AdminAddQuizPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState(null)

  // Quiz state
  const [quizData, setQuizData] = useState({
    quiz_title: '',
    category: '',
    difficulty_level: 'Medium',
    time_limit: 30,
    description: '',
    passing_score: 60,
  })

  const [questions, setQuestions] = useState([])
  const [expandedQuestionId, setExpandedQuestionId] = useState(null)

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories()
        setCategories(data.categories || [])
      } catch (err) {
        console.error('Failed to fetch categories:', err)
      }
    }
    fetchCategories()
  }, [])

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  // Handle quiz data changes
  const handleQuizChange = (e) => {
    const { name, value } = e.target
    setQuizData((prev) => ({
      ...prev,
      [name]: name === 'time_limit' || name === 'passing_score' ? parseInt(value) : value,
    }))
  }

  // Handle difficulty level selection
  const handleDifficultyChange = (level) => {
    setQuizData((prev) => ({
      ...prev,
      difficulty_level: level,
    }))
  }

  // description is handled via handleQuizChange (normal input)

  // Validate form
  const validateForm = () => {
    if (!quizData.quiz_title.trim()) {
      setError('Quiz title is required')
      return false
    }
    if (!quizData.category) {
      setError('Please select a category')
      return false
    }

    return true
  }

  // Handle publish quiz
  const handlePublish = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    setError(null)

    try {
      const publishQuiz = { ...quizData, status_or_badge: 'Active' }
      const response = await createQuiz(publishQuiz)
      const createdQuiz = response.quiz

      // create questions if any
      if ((questions || []).length > 0) {
        const payloads = questions.map(q => ({
          quiz_id: createdQuiz._id,
          question_text: q.question_text,
          options: q.options,
          correct_answer: q.correct_answer,
          difficulty: q.difficulty || 'Easy',
        }))
        try {
          await Promise.all(payloads.map(p => createQuestion(p)))
        } catch (qerr) {
          console.error('Failed to create some questions', qerr)
          // continue
          alert('Quiz published but failed to create some questions')
        }
      }

      setLoading(false)
      alert('Quiz published successfully!')
      navigate('/admin/quizzes')
    } catch (err) {
      console.error('Publish error:', err)
      setError(err.message || 'Failed to publish quiz')
      setLoading(false)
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

          {/* Quiz Questions sidebar removed (moved into main form) */}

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
          <input type="search" className="form-control admin-search" placeholder="Search dashboard..." />
          <div className="d-flex align-items-center gap-2">
            <button type="button" className="btn admin-icon-btn" aria-label="Notifications">🔔</button>
            <button type="button" className="btn admin-icon-btn" aria-label="Settings">⚙</button>
            <div className="profile-dot" aria-hidden="true"></div>
          </div>
        </header>

        <main className="admin-content p-4">
          <h1 className="fw-bold mb-1">New Quiz Setup</h1>
          <p className="text-secondary mb-4">Configure your assessment details and assign it to a category.</p>

          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              {error}
              <button type="button" className="btn-close" onClick={() => setError(null)}></button>
            </div>
          )}

          <form>
            {/* General Information Section */}
            <div className="card border-0 shadow-sm admin-edit-card mb-3">
              <div className="card-body p-3 p-md-4">
                <h2 className="h5 fw-bold mb-3">General Information</h2>

                <div className="mb-3">
                  <label className="form-label admin-edit-label">Quiz Title *</label>
                  <input
                    className="form-control admin-edit-input"
                    placeholder="e.g. Introduction to Advanced Calculus"
                    name="quiz_title"
                    value={quizData.quiz_title}
                    onChange={handleQuizChange}
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-12 col-lg-6">
                    <label className="form-label admin-edit-label">Category *</label>
                    <select
                      className="form-select admin-edit-input"
                      name="category"
                      value={quizData.category}
                      onChange={handleQuizChange}
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.category_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label admin-edit-label">Difficulty Level</label>
                    <div className="d-flex gap-2 admin-quiz-diff-wrap">
                      {['Easy', 'Medium', 'Hard'].map((level) => (
                        <button
                          key={level}
                          type="button"
                          className={`btn admin-diff-btn ${quizData.difficulty_level === level ? 'active' : ''}`}
                          onClick={() => handleDifficultyChange(level)}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-12 col-lg-6">
                    <label className="form-label admin-edit-label">Time Limit (minutes)</label>
                    <input
                      className="form-control admin-edit-input"
                      type="number"
                      name="time_limit"
                      value={quizData.time_limit}
                      onChange={handleQuizChange}
                      min="1"
                    />
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label admin-edit-label">Passing Score (%)</label>
                    <input
                      className="form-control admin-edit-input"
                      type="number"
                      name="passing_score"
                      value={quizData.passing_score}
                      onChange={handleQuizChange}
                      min="0"
                      max="100"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label admin-edit-label">Description</label>
                  <div style={{ marginBottom: '2rem' }}>
                    <textarea
                      name="description"
                      className="form-control admin-edit-input"
                      placeholder="Provide instructions or context for the quiz..."
                      value={quizData.description}
                      onChange={handleQuizChange}
                      style={{ minHeight: 140 }}
                    />
                  </div>
                </div>
              </div>
              </div>

              <div className="d-flex justify-content-end mb-3">
                <button
                  type="button"
                  className="btn btn-link fw-semibold"
                  onClick={() => {
                    const draft = { _id: `new-${Date.now()}`, question_text: '', options: ['', '', '', ''], correct_answer: '', difficulty: 'Easy', isNew: true }
                    setQuestions(prev => [draft, ...prev])
                    setExpandedQuestionId(draft._id)
                  }}
                >
                  + Add Question
                </button>
              </div>

              <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-primary flex-grow-1 admin-create-quiz-btn"
                onClick={handlePublish}
                disabled={loading}
              >
                {loading ? 'Publishing...' : 'Publish Quiz'}
              </button>
            </div>
          </form>
        </main>
      </section>
    </div>
  )
}

export default AdminAddQuizPage
