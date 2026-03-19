function QuestionPanel({
  question,
  questionNumber,
  totalQuestions,
  selectedOption,
  onSelectOption,
  onPrevious,
  onNext,
  onToggleFlag,
  isFlagged,
  isLastQuestion,
}) {
  return (
    <section className="quiz-content p-3 p-md-4 p-lg-5">
      <span className="badge rounded-pill badge-bg text-uppercase mb-3">Programming Level 1</span>

      <p className="small text-secondary mb-2">Question {questionNumber} of {totalQuestions}</p>

      <h2 className="question-title fw-bold mb-4">{question.prompt}</h2>

      <div className="d-grid gap-3 mb-4">
        {question.options.map((option) => (
          <button
            type="button"
            key={option.id}
            className={`option-card btn text-start p-3 border ${option.id === selectedOption ? 'selected' : ''}`}
            onClick={() => onSelectOption(option.id)}
          >
            <span className={`option-label me-3 ${option.id === selectedOption ? 'selected-label' : ''}`}>{option.id}</span>
            <span className="fw-semibold option-text">{option.label}</span>
          </button>
        ))}
      </div>

      <div className="chart-placeholder border rounded-4 mb-4 d-flex align-items-center justify-content-center text-secondary small text-uppercase">
        {question.hint}
      </div>

      <div className="action-footer border-top pt-4 d-flex flex-column flex-md-row gap-3 justify-content-between align-items-md-center">
        <button type="button" onClick={onPrevious} className="btn btn-link text-secondary text-decoration-none fw-semibold px-0 text-start">
          ← Previous
        </button>

        <div className="d-flex gap-3 w-100 w-md-auto justify-content-md-end">
          <button type="button" onClick={onToggleFlag} className={`btn btn-light border fw-semibold flex-fill flex-md-grow-0 ${isFlagged ? 'text-danger' : ''}`}>
            {isFlagged ? 'Unflag Question' : 'Flag Question'}
          </button>
          <button type="button" onClick={onNext} className="btn btn-primary fw-semibold px-4 flex-fill flex-md-grow-0 save-btn">
            {isLastQuestion ? 'Finish Quiz →' : 'Save & Next →'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default QuestionPanel
