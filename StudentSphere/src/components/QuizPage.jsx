import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Header from './layout/Header'
import Footer from './layout/Footer'
import QuestionNavigator from './QuestionNavigator'
import QuestionPanel from './QuestionPanel'
import { getLeaderboardByQuiz } from '../utils/leaderboardApi'

function QuizPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [flaggedQuestions, setFlaggedQuestions] = useState([])
  const [showResult, setShowResult] = useState(false)
  const [quizStartTime] = useState(Date.now())
  const [quizEndTime, setQuizEndTime] = useState(null)
  const [quizInfo, setQuizInfo] = useState(null)
  const [loadingQuiz, setLoadingQuiz] = useState(true)
  const [quizError, setQuizError] = useState(null)
  const [quizLeaderboard, setQuizLeaderboard] = useState([])

  const quizId = location.state?.quizId || new URLSearchParams(location.search).get('quizId')

  useEffect(() => {
    let isCancelled = false

    const fetchQuiz = async () => {
      if (!quizId) {
        setQuizInfo(null)
        setQuizError('No quiz selected. Start a quiz from a category page.')
        setLoadingQuiz(false)
        return
      }

      setLoadingQuiz(true)
      setQuizError(null)

      try {
        const response = await fetch(`/api/quizzes/${quizId}`)
        if (!response.ok) {
          throw new Error('Failed to load quiz data')
        }

        const data = await response.json()
        const quiz = data.quiz
        const mappedQuestions = (quiz.questions || []).map((question, index) => {
          const letters = ['A', 'B', 'C', 'D', 'E', 'F']
          const options = (question.options || []).map((option, optionIndex) => ({
            id: letters[optionIndex],
            label: option,
          }))
          const correctIndex = (question.options || []).findIndex((option) => option === question.correct_answer)

          return {
            id: question._id || String(index + 1),
            prompt: question.question_text,
            options,
            correctOption: letters[correctIndex >= 0 ? correctIndex : 0],
            explanation: question.explanation || 'No explanation available.',
            hint: `Difficulty: ${question.difficulty || quiz.difficulty_level || 'Medium'}`,
          }
        })

        if (!isCancelled) {
          setQuizInfo({
            id: quiz._id,
            title: quiz.quiz_title,
            questions: mappedQuestions,
          })
          setQuizError(mappedQuestions.length === 0 ? 'No Data' : null)
          setCurrentQuestionIndex(0)
          setAnswers({})
          setFlaggedQuestions([])
          setShowResult(false)
          setQuizEndTime(null)
        }
      } catch (error) {
        if (!isCancelled) {
          setQuizError(error.message)
          setQuizInfo(null)
        }
      } finally {
        if (!isCancelled) {
          setLoadingQuiz(false)
        }
      }
    }

    fetchQuiz()

    return () => {
      isCancelled = true
    }
  }, [quizId])

  useEffect(() => {
    let isCancelled = false

    const fetchQuizLeaderboard = async () => {
      if (!showResult || !quizInfo?.id) {
        setQuizLeaderboard([])
        return
      }

      try {
        const response = await getLeaderboardByQuiz(quizInfo.id, 1, 3)
        if (!isCancelled) {
          setQuizLeaderboard(response?.leaderboard || [])
        }
      } catch (error) {
        if (!isCancelled) {
          setQuizLeaderboard([])
        }
      }
    }

    fetchQuizLeaderboard()

    return () => {
      isCancelled = true
    }
  }, [showResult, quizInfo?.id])

  const sessionQuestions = quizInfo?.questions || []
  const quizTitle = quizInfo?.title || 'Quiz'

  if (!loadingQuiz && quizInfo && sessionQuestions.length === 0) {
    return (
      <div className="quiz-page bg-body-tertiary min-vh-100 d-flex align-items-center justify-content-center p-3">
        <div className="card border-0 shadow-sm p-4 text-center" style={{ maxWidth: '520px' }}>
          <h1 className="h4 fw-bold mb-2">No Data</h1>
          <p className="text-secondary mb-3">This quiz does not have any questions yet.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/quiz')}>
            Back to Quizzes
          </button>
        </div>
      </div>
    )
  }

  const currentQuestion = sessionQuestions[currentQuestionIndex]
  const answeredQuestionNumbers = sessionQuestions
    .map((question, index) => ({ question, number: index + 1 }))
    .filter(({ question }) => answers[question.id] !== undefined)
    .map(({ number }) => number)

  const resultData = useMemo(() => {
    const totalQuestions = sessionQuestions.length
    const correctCount = sessionQuestions.filter((question) => answers[question.id] === question.correctOption).length
    const incorrectCount = answeredQuestionNumbers.length - correctCount
    const skippedCount = totalQuestions - answeredQuestionNumbers.length
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0

    return {
      totalQuestions,
      correctCount,
      incorrectCount,
      skippedCount,
      accuracy,
      xp: correctCount * 170,
      rank: '#4',
      bestStreak: Math.max(1, correctCount),
    }
  }, [answers, answeredQuestionNumbers.length, sessionQuestions])

  const handleSelectOption = (optionId) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }))
  }

  const handleQuestionSelect = (questionNumber) => {
    setCurrentQuestionIndex(questionNumber - 1)
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1)
    }
  }

  const handleToggleFlag = () => {
    const questionNumber = currentQuestionIndex + 1

    setFlaggedQuestions((prev) => {
      if (prev.includes(questionNumber)) {
        return prev.filter((item) => item !== questionNumber)
      }

      return [...prev, questionNumber]
    })
  }

  const handleNext = async () => {
    if (currentQuestionIndex === sessionQuestions.length - 1) {
      const endTime = Date.now()
      setQuizEndTime(endTime)
      
      const timeTaken = Math.max(1, Math.round((endTime - quizStartTime) / 1000))
      
      try {
        const token = localStorage.getItem('token')
        if (token && quizInfo?.id) {
          const submissionAnswers = Object.fromEntries(
            Object.entries(answers).map(([questionId, selectedOptionId]) => {
              const question = sessionQuestions.find((item) => String(item.id) === String(questionId))
              const selectedLabel = question?.options.find((option) => option.id === selectedOptionId)?.label || selectedOptionId
              return [questionId, selectedLabel]
            })
          )

          await fetch('http://localhost:5000/api/quiz-attempts/attempt', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              quiz_id: quizInfo.id,
              answers: submissionAnswers,
              time_taken: timeTaken
            })
          })
        }
      } catch (error) {
        console.error("Error submitting quiz attempt:", error)
      }

      setShowResult(true)
      return
    }

    setCurrentQuestionIndex((prev) => prev + 1)
  }

  const handleRetry = () => {
    setCurrentQuestionIndex(0)
    setAnswers({})
    setFlaggedQuestions([])
    setShowResult(false)
    setQuizEndTime(null)
  }

  if (loadingQuiz) {
    return (
      <div className="quiz-page bg-body-tertiary min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border mb-3" role="status" />
          <p className="mb-0 text-secondary">Loading quiz...</p>
        </div>
      </div>
    )
  }

  if (quizError && !quizInfo) {
    return (
      <div className="quiz-page bg-body-tertiary min-vh-100 d-flex align-items-center justify-content-center p-3">
        <div className="card border-0 shadow-sm p-4 text-center" style={{ maxWidth: '520px' }}>
          <h1 className="h4 fw-bold mb-2">Quiz unavailable</h1>
          <p className="text-secondary mb-3">{quizError}</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/quiz')}>
            Back to Quizzes
          </button>
        </div>
      </div>
    )
  }

  const elapsedSeconds = Math.max(1, Math.round(((quizEndTime || Date.now()) - quizStartTime) / 1000))
  const elapsedMinutes = Math.floor(elapsedSeconds / 60)
  const remainingSeconds = elapsedSeconds % 60
  const elapsedText = `${elapsedMinutes}m ${String(remainingSeconds).padStart(2, '0')}s`

  if (showResult) {
    return (
      <div className="quiz-result-page bg-body-tertiary min-vh-100">
        <Header variant="main" showSearch searchPlaceholder="Search quizzes..." />

        <main className="py-3 py-md-4">
          <div className="container">
            <div className="row g-3 g-lg-4">
              <div className="col-12 col-lg-8">
                <div className="card border-0 shadow-sm result-summary-card mb-3">
                  <div className="card-body p-3 p-md-4 p-lg-5 text-center">
                    <div className="result-medal mb-3">✦</div>
                    <h1 className="fw-bold mb-2">Quiz Completed!</h1>
                    <p className="text-secondary mb-4">
                      Outstanding performance on {quizTitle}. You're ahead of 92% of students this week.
                    </p>

                    <div className="row g-3 align-items-center">
                      <div className="col-12 col-md-4">
                        <div className="result-accuracy-circle mx-auto">
                          <strong>{resultData.accuracy}%</strong>
                          <span>Accuracy</span>
                        </div>
                      </div>
                      <div className="col-12 col-md-8">
                        <div className="row g-2 text-start">
                          <div className="col-6">
                            <div className="result-stat-box">
                              <p className="mb-1 small text-secondary">XP Earned</p>
                              <p className="mb-0 fw-bold text-primary">+{resultData.xp} XP</p>
                            </div>
                          </div>
                          <div className="col-6">
                            <div className="result-stat-box">
                              <p className="mb-1 small text-secondary">Time Taken</p>
                              <p className="mb-0 fw-bold">{elapsedText}</p>
                            </div>
                          </div>
                          <div className="col-6">
                            <div className="result-stat-box">
                              <p className="mb-1 small text-secondary">Best Streak</p>
                              <p className="mb-0 fw-bold text-warning">{resultData.bestStreak}</p>
                            </div>
                          </div>
                          <div className="col-6">
                            <div className="result-stat-box">
                              <p className="mb-1 small text-secondary">Rank</p>
                              <p className="mb-0 fw-bold">{resultData.rank}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-center gap-2 gap-md-3 mt-4 flex-wrap">
                      <button type="button" className="btn btn-primary px-4" onClick={() => navigate('/quiz')}>
                        Explore More Quizzes
                      </button>
                      <button type="button" className="btn btn-light border px-4" onClick={handleRetry}>Try Again</button>
                    </div>
                  </div>
                </div>

                <h2 className="h5 fw-bold mb-3">Performance Breakdown</h2>

                <div className="d-grid gap-3">
                  {sessionQuestions.map((question) => {
                    const selectedOption = answers[question.id]
                    const selectedLabel = question.options.find((option) => option.id === selectedOption)?.label
                    const correctLabel = question.options.find((option) => option.id === question.correctOption)?.label
                    const isCorrect = selectedOption === question.correctOption

                    return (
                      <article className="card border-0 shadow-sm result-question-card" key={question.id}>
                        <div className="card-body p-3 p-md-4">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <p className="small text-uppercase text-secondary fw-bold mb-0">Question {String(question.id).padStart(2, '0')}</p>
                            <span className={`small fw-semibold ${isCorrect ? 'text-success' : 'text-danger'}`}>
                              {isCorrect ? 'Correct' : 'Incorrect'}
                            </span>
                          </div>

                          <h3 className="h6 fw-bold mb-3">{question.prompt}</h3>

                          <div className={`result-answer-row ${isCorrect ? 'result-correct' : 'result-wrong'} mb-2`}>
                            <span>{selectedLabel || 'Skipped'}</span>
                            <strong>{isCorrect ? 'Your Answer' : 'Your Answer'}</strong>
                          </div>

                          {!isCorrect && (
                            <div className="result-answer-row result-correct mb-2">
                              <span>{correctLabel}</span>
                              <strong>Correct Answer</strong>
                            </div>
                          )}

                          <div className="result-explanation-box">
                            <strong>Explanation: </strong>
                            {question.explanation}
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <div className="card border-0 shadow-sm result-side-card mb-3">
                  <div className="card-body p-3 p-md-4">
                    <h3 className="h6 fw-bold mb-3">Badges Earned</h3>
                    <div className="row g-2">
                      <div className="col-6">
                        <div className="result-badge-box">
                          <p className="result-badge-icon">⚡</p>
                          <p className="mb-0 fw-semibold small">Quick Thinker</p>
                          <p className="mb-0 small text-secondary">Under 15 mins</p>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="result-badge-box">
                          <p className="result-badge-icon">◎</p>
                          <p className="mb-0 fw-semibold small">Subject Master</p>
                          <p className="mb-0 small text-secondary">85% accuracy</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm result-side-card mb-3">
                  <div className="card-body p-3 p-md-4">
                    <h3 className="h6 fw-bold mb-3">Top Performances</h3>
                    <div className="d-grid gap-2">
                      {quizLeaderboard.length > 0 ? (
                        quizLeaderboard.map((entry) => (
                          <div
                            className={`result-rank-row ${entry.rank === 1 ? 'active' : ''}`}
                            key={`${entry._id || entry.rank}-${entry.user_id?._id || entry.user_id?.name || 'leaderboard'}`}
                          >
                            <span>
                              {entry.rank}. {entry.user_id?.name || 'Student'}
                            </span>
                            <strong>{entry.score} PTS</strong>
                          </div>
                        ))
                      ) : (
                        <div className="result-rank-row">
                          <span>No leaderboard data yet</span>
                          <strong>--</strong>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-light border w-100 mt-3 text-primary fw-semibold"
                      onClick={() => navigate('/leaderboard')}
                    >
                      View Full Leaderboard
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer variant="main" />
      </div>
    )
  }

  return (
    <div className="quiz-page">
      <Header variant="quiz" />

      <main className="quiz-main">
        <div className="row g-0 min-vh-content">
          <div className="col-12 col-lg-3 col-xl-3">
            <QuestionNavigator
              totalQuestions={sessionQuestions.length}
              answeredQuestions={answeredQuestionNumbers}
              activeQuestion={currentQuestionIndex + 1}
              onQuestionSelect={handleQuestionSelect}
              flaggedQuestions={flaggedQuestions}
            />
          </div>
          <div className="col-12 col-lg-9 col-xl-9">
            <QuestionPanel
              question={currentQuestion}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={sessionQuestions.length}
              selectedOption={answers[currentQuestion.id]}
              onSelectOption={handleSelectOption}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onToggleFlag={handleToggleFlag}
              isFlagged={flaggedQuestions.includes(currentQuestionIndex + 1)}
              isLastQuestion={currentQuestionIndex === sessionQuestions.length - 1}
              quizTitle={quizTitle}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default QuizPage
