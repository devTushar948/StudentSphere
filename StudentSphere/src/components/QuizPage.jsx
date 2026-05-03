import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './layout/Header'
import Footer from './layout/Footer'
import QuestionNavigator from './QuestionNavigator'
import QuestionPanel from './QuestionPanel'

const programmingLevelOneQuestions = [
  {
    id: 1,
    prompt: 'What is the correct time complexity of binary search on a sorted array?',
    options: [
      { id: 'A', label: 'O(n)' },
      { id: 'B', label: 'O(log n)' },
      { id: 'C', label: 'O(n log n)' },
      { id: 'D', label: 'O(1)' },
    ],
    correctOption: 'B',
    explanation: 'Binary search halves the search space in every step, giving logarithmic time complexity.',
    hint: 'Think about divide-and-conquer complexity.',
  },
  {
    id: 2,
    prompt: 'Which JavaScript method adds one or more elements to the end of an array?',
    options: [
      { id: 'A', label: 'shift()' },
      { id: 'B', label: 'unshift()' },
      { id: 'C', label: 'push()' },
      { id: 'D', label: 'pop()' },
    ],
    correctOption: 'C',
    explanation: 'push() appends elements to the end of an array and returns the new length.',
    hint: 'Array methods: add at end vs remove at end.',
  },
  {
    id: 3,
    prompt: 'In Object-Oriented Programming, what does encapsulation primarily mean?',
    options: [
      { id: 'A', label: 'Using multiple inheritance in one class' },
      { id: 'B', label: 'Combining data and related methods in one unit with access control' },
      { id: 'C', label: 'Converting code into machine language' },
      { id: 'D', label: 'Writing only global functions' },
    ],
    correctOption: 'B',
    explanation: 'Encapsulation binds data and behavior and controls access through public/private interfaces.',
    hint: 'It is about data hiding and controlled access.',
  },
  {
    id: 4,
    prompt: 'Which SQL clause is used to filter rows after grouping?',
    options: [
      { id: 'A', label: 'WHERE' },
      { id: 'B', label: 'ORDER BY' },
      { id: 'C', label: 'HAVING' },
      { id: 'D', label: 'LIMIT' },
    ],
    correctOption: 'C',
    explanation: 'HAVING filters grouped results, while WHERE filters rows before grouping.',
    hint: 'Filtering aggregate groups requires a specific clause.',
  },
  {
    id: 5,
    prompt: 'What is the output of 2 + "2" in JavaScript?',
    options: [
      { id: 'A', label: '4' },
      { id: 'B', label: '22' },
      { id: 'C', label: 'NaN' },
      { id: 'D', label: 'undefined' },
    ],
    correctOption: 'B',
    explanation: 'When one operand is a string, + performs string concatenation in JavaScript.',
    hint: 'Type coercion with + is important in JS.',
  },
]

function QuizPage() {
  const navigate = useNavigate()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [flaggedQuestions, setFlaggedQuestions] = useState([])
  const [showResult, setShowResult] = useState(false)
  const [quizStartTime] = useState(Date.now())
  const [quizEndTime, setQuizEndTime] = useState(null)

  const currentQuestion = programmingLevelOneQuestions[currentQuestionIndex]
  const answeredQuestionNumbers = Object.keys(answers).map((key) => Number(key))

  const resultData = useMemo(() => {
    const totalQuestions = programmingLevelOneQuestions.length
    const correctCount = programmingLevelOneQuestions.filter((question) => answers[question.id] === question.correctOption).length
    const incorrectCount = answeredQuestionNumbers.length - correctCount
    const skippedCount = totalQuestions - answeredQuestionNumbers.length
    const accuracy = Math.round((correctCount / totalQuestions) * 100)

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
  }, [answers, answeredQuestionNumbers.length])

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
    if (currentQuestionIndex === programmingLevelOneQuestions.length - 1) {
      const endTime = Date.now()
      setQuizEndTime(endTime)
      
      const timeTaken = Math.max(1, Math.round((endTime - quizStartTime) / 1000))
      
      try {
        const token = localStorage.getItem('token')
        if (token) {
          // Note: using placeholder quiz_id and question definitions just to satisfy integration requirements
          // In a real flow, the quiz and questions would be fetched from the backend first and have proper MongoDB ObjectIds
          await fetch('http://localhost:5000/api/quiz-attempts/attempt', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              quiz_id: '000000000000000000000000', // Need real quiz ID
              answers: answers,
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
                      Outstanding performance on "Programming Level 1". You're ahead of 92% of students this week.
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
                  {programmingLevelOneQuestions.map((question) => {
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
                      <div className="result-rank-row"><span>1. Elena Rodriguez</span><strong>95%</strong></div>
                      <div className="result-rank-row"><span>2. Marcus Chen</span><strong>91%</strong></div>
                      <div className="result-rank-row active"><span>4. You (Alex)</span><strong>{resultData.accuracy}%</strong></div>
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

                <div className="card border-0 shadow-sm result-help-card">
                  <div className="card-body p-3 p-md-4">
                    <p className="small text-primary fw-semibold mb-1">Need Help?</p>
                    <p className="small text-secondary mb-3">Unsure on some concepts? Ask a mentor for detailed feedback.</p>
                    <button type="button" className="btn btn-primary w-100" onClick={() => navigate('/mentor')}>
                      Connect with Mentors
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
              totalQuestions={programmingLevelOneQuestions.length}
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
              totalQuestions={programmingLevelOneQuestions.length}
              selectedOption={answers[currentQuestion.id]}
              onSelectOption={handleSelectOption}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onToggleFlag={handleToggleFlag}
              isFlagged={flaggedQuestions.includes(currentQuestionIndex + 1)}
              isLastQuestion={currentQuestionIndex === programmingLevelOneQuestions.length - 1}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default QuizPage
