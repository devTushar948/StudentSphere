function QuestionNavigator({
  totalQuestions,
  answeredQuestions,
  activeQuestion,
  onQuestionSelect,
  flaggedQuestions,
}) {
  const questionNumbers = Array.from({ length: totalQuestions }, (_, index) => index + 1)

  return (
    <aside className="quiz-sidebar border-end bg-white h-100 d-flex flex-column">
      <div className="p-3 p-md-4">
        <p className="small fw-bold text-uppercase text-secondary mb-3">Question Navigator</p>
        <div className="d-grid question-grid gap-2">
          {questionNumbers.map((number) => {
            const isAnswered = answeredQuestions.includes(number)
            const isActive = activeQuestion === number
            const isFlagged = flaggedQuestions.includes(number)

            return (
              <button
                type="button"
                className={`btn btn-sm nav-question-btn ${isAnswered ? 'btn-filled' : ''} ${isActive ? 'btn-active' : ''} ${isFlagged ? 'btn-flagged' : ''}`}
                key={number}
                onClick={() => onQuestionSelect(number)}
              >
                {number}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-auto p-3 p-md-4">
        <div className="tip-box border rounded-3 p-3">
          <p className="mb-1 fw-semibold small text-dark">◌ Quick Tip</p>
          <p className="mb-0 small text-secondary">
            You can flag questions to review them later before submitting your final answers.
          </p>
        </div>
      </div>
    </aside>
  )
}

export default QuestionNavigator
