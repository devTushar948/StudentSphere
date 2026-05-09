import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { markUserLoggedOut } from '../utils/auth'
import { getQuizById, updateQuiz, getQuestionsByQuiz, createQuestion, updateQuestion, deleteQuestion } from '../utils/quizApi'

// Admin edit page now uses live quiz data from backend. Removed static sample quizMap.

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
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [timeLimit, setTimeLimit] = useState(45)
  const [attempts, setAttempts] = useState(2)
  const [passingScore, setPassingScore] = useState(75)
  const [visibility, setVisibility] = useState('Public')
  const [randomize, setRandomize] = useState(true)
  const [showAnswers, setShowAnswers] = useState(false)

  const [questions, setQuestions] = useState([])
  const [deletedQuestionIds, setDeletedQuestionIds] = useState([])
  const [expandedQuestionId, setExpandedQuestionId] = useState(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setLoading(true)
      try {
        const quizResp = await getQuizById(quizId)
        const quiz = quizResp?.quiz || location.state?.quiz || {}

        if (!mounted) return
        setTitle(quiz.quiz_title || quiz.title || formatNameFromSlug(quizId) || 'Quiz Title')
        setDescription(quiz.description || '')
        setTimeLimit(quiz.time_limit ?? 45)
        setAttempts(quiz.total_attempts ?? quiz.attempts ?? 2)
        setPassingScore(quiz.passing_score ?? 75)
        setVisibility(quiz.visibility || (quiz.status_or_badge === 'Active' ? 'Public' : 'Private') || 'Public')
        setRandomize(!!quiz.randomize)
        setShowAnswers(!!quiz.showAnswers)

        const qResp = await getQuestionsByQuiz(quizId)
        if (!mounted) return
        setQuestions(qResp?.questions || [])
        // expand first question if present
        if ((qResp?.questions || []).length > 0) setExpandedQuestionId(qResp.questions[0]._id)
      } catch (err) {
        console.error('Failed to load quiz', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()
    return () => {
      mounted = false
    }
  }, [quizId, location.state])

  const handleLogout = () => {
    markUserLoggedOut()
    navigate('/home', { replace: true })
  }

  const handleUpdateQuiz = async () => {
    setSaving(true)
    try {
      await updateQuiz(quizId, {
        quiz_title: title,
        description,
        time_limit: Number(timeLimit),
        total_attempts: Number(attempts),
        passing_score: Number(passingScore),
        visibility,
        randomize,
        showAnswers,
      })
      // process question changes: create new, update existing, delete removed
      try {
        // deletions
        await Promise.all((deletedQuestionIds || []).map(id => deleteQuestion(id)))

        // creations
        const newQuestions = questions.filter(q => q.isNew)
        for (const q of newQuestions) {
          const payload = {
            quiz_id: quizId,
            question_text: q.question_text,
            options: q.options,
            correct_answer: q.correct_answer,
            difficulty: q.difficulty || 'Easy',
          }
          await createQuestion(payload)
        }

        // updates
        const updatedQuestions = questions.filter(q => !q.isNew)
        await Promise.all(updatedQuestions.map(q => updateQuestion(q._id, {
          quiz_id: quizId,
          question_text: q.question_text,
          options: q.options,
          correct_answer: q.correct_answer,
          difficulty: q.difficulty || 'Easy',
        })))
      } catch (qerr) {
        console.error('Failed to sync questions', qerr)
        // continue - we still navigate but warn user
        alert('Quiz updated but failed to synchronize some questions')
      }

      navigate('/admin/quizzes')
    } catch (err) {
      console.error('Update quiz failed', err)
      window.alert('Failed to update quiz')
    } finally {
      setSaving(false)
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

        <main className="admin-content admin-edit-quiz-content p-4">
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
                    <input className="form-control admin-edit-input" value={title} onChange={(e) => setTitle(e.target.value)} />
                  </div>

                  <div className="mb-3">
                    <label className="form-label admin-edit-label">Description</label>
                    <textarea className="form-control admin-edit-input admin-edit-quiz-description" value={description} onChange={(e) => setDescription(e.target.value)} />
                  </div>

                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label admin-edit-label">Time Limit (minutes)</label>
                      <input className="form-control admin-edit-input" value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label admin-edit-label">Total Attempts</label>
                      <input className="form-control admin-edit-input" value={attempts} onChange={(e) => setAttempts(e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                <h2 className="h5 fw-bold mb-0">Quiz Questions ({questions.length})</h2>
                <button type="button" className="btn btn-link text-decoration-none fw-semibold p-0" onClick={() => {
                  // insert a new draft question at top
                  const draft = { _id: `new-${Date.now()}`, question_text: '', options: ['', '', '', ''], correct_answer: '', difficulty: 'Easy', isNew: true }
                  setQuestions((prev) => [draft, ...prev])
                  setExpandedQuestionId(draft._id)
                }}>+ Add Question</button>
              </div>

              {questions.map((q, idx) => (
                q._id === expandedQuestionId ? (
                  <div key={q._id} className="card border-0 shadow-sm admin-edit-card mb-3 admin-question-expanded">
                    <div className="card-body p-3 p-md-4">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="admin-question-pill">Question {idx + 1}</span>
                        <div>
                          <button type="button" className="btn btn-link p-0 text-secondary text-decoration-none me-2" onClick={() => {
                            if (q.isNew) {
                              // remove draft
                              setQuestions((prev) => prev.filter((x) => x._id !== q._id))
                              setExpandedQuestionId(null)
                              return
                            }
                            // mark for deletion and remove locally — will be deleted on Update Quiz
                            if (!confirm('Delete this question?')) return
                            setDeletedQuestionIds(prev => [...prev, q._id])
                            setQuestions(prev => prev.filter(x => x._id !== q._id))
                            setExpandedQuestionId(null)
                          }}>🗑</button>
                          <button type="button" className="btn btn-link p-0 text-secondary" onClick={() => setExpandedQuestionId(null)}>Collapse</button>
                        </div>
                      </div>

                      <div className="mb-3">
                        <textarea className="form-control admin-edit-input" value={q.question_text} onChange={(e) => setQuestions(prev => prev.map(x => x._id === q._id ? { ...x, question_text: e.target.value } : x))} />
                      </div>

                      <div className="d-grid gap-2">
                        {q.options.map((opt, i) => (
                          <label key={i} className={`admin-answer-row ${q.correct_answer === opt ? 'selected' : ''}`}>
                            <input type="radio" name={`q-${q._id}`} checked={q.correct_answer === opt} onChange={() => setQuestions(prev => prev.map(x => x._id === q._id ? { ...x, correct_answer: opt } : x))} />
                            <input className="form-control ms-2" value={opt} onChange={(e) => setQuestions(prev => prev.map(x => x._id === q._id ? { ...x, options: x.options.map((o, idx2) => idx2 === i ? e.target.value : o) } : x))} />
                          </label>
                        ))}
                      </div>

                      <div className="d-flex justify-content-end gap-2 mt-3">
                        <button type="button" className="btn btn-light border px-3" onClick={() => setExpandedQuestionId(null)}>Cancel</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={q._id} className="card border-0 shadow-sm admin-edit-card mb-2">
                    <div className="card-body py-3 d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        <span className="admin-question-pill muted">Question {idx + 1}</span>
                        <span className="text-secondary">{(q.question_text || '').slice(0, 60)}{(q.question_text || '').length > 60 ? '...' : ''}</span>
                      </div>
                      <button type="button" className="btn btn-link p-0 text-secondary text-decoration-none" onClick={() => setExpandedQuestionId(q._id)}>Edit</button>
                    </div>
                  </div>
                )
              ))}
 
            </div>

 
          </div>
        </main>
      </section>
    </div>
  )
}

export default AdminEditQuizPage
