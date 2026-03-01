/**
 * Submission — answer input field and submit button.
 */
export default function Submission({ answer, setAnswer, onSubmit, isSubmitting, disabled }) {
  const canSubmit = answer.trim().length > 0 && !disabled && !isSubmitting;

  return (
    <div className="submission-wrap">
      <h2 className="section-title">Your Answer</h2>
      <p className="submission-hint">
        Run your code against the puzzle input, then enter your computed answer below.
      </p>

      <div className="submission-input-row">
        <input
          className="answer-input"
          type="text"
          placeholder="Enter your answer..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={disabled}
          onKeyDown={(e) => e.key === "Enter" && canSubmit && onSubmit()}
        />
        <button
          className={`btn-submit ${isSubmitting ? "btn-submit-loading" : ""}`}
          onClick={onSubmit}
          disabled={!canSubmit}
        >
          {isSubmitting ? (
            <><span className="spin-sm" /> Submitting...</>
          ) : (
            <><span className="submit-icon">🚀</span> Submit</>
          )}
        </button>
      </div>

      {disabled && (
        <p className="submission-disabled-note">⏰ Challenge has ended. Submissions are closed.</p>
      )}
    </div>
  );
}
