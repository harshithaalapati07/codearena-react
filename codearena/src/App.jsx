import { useState, useEffect } from "react";
import Header from "./components/Header";
import CodeEditor from "./components/CodeEditor";
import ProblemPanel from "./components/ProblemPanel";
import ResultsModal from "./components/ResultsModal";
import { fetchQuestion, fetchPuzzleInput, submitAnswer } from "./services/api";

const QUESTION_ID = "1";
const USER_ID = "user_42";
const USERNAME = "advent_hacker";
const TIMER_DURATION = 60 * 60;

export default function App() {
  const [question, setQuestion] = useState(null);
  const [puzzleInput, setPuzzleInput] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [executionOutput, setExecutionOutput] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [answer, setAnswer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultsModal, setResultsModal] = useState(null);
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATION);
  const [challengeEnded, setChallengeEnded] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [qData, pInput] = await Promise.all([
          fetchQuestion(QUESTION_ID),
          fetchPuzzleInput(QUESTION_ID, USER_ID),
        ]);
        setQuestion(qData);
        setPuzzleInput(pInput);
      } catch (err) {
        setError(err.message || "Failed to load challenge data.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) { setChallengeEnded(true); return; }
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { setChallengeEnded(true); clearInterval(interval); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async () => {
    if (!answer.trim() || challengeEnded || isSubmitting) return;
    try {
      setIsSubmitting(true);
      const result = await submitAnswer({ userId: USER_ID, questionId: QUESTION_ID, answer: answer.trim() });
      setResultsModal(result);
    } catch (err) {
      setResultsModal({ error: err.message || "Submission failed." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-root">
      <Header username={USERNAME} timeLeft={timeLeft} challengeEnded={challengeEnded} />
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <p className="loading-text">Loading challenge...</p>
        </div>
      )}
      {error && !loading && (
        <div className="error-banner">
          <span>⚠ {error}</span>
          <button onClick={() => window.location.reload()} className="retry-btn">Retry</button>
        </div>
      )}
      {!loading && !error && (
        <main className="main-split">
          <div className="split-left">
            <ProblemPanel
              question={question} puzzleInput={puzzleInput}
              answer={answer} setAnswer={setAnswer}
              onSubmit={handleSubmit} isSubmitting={isSubmitting}
              disabled={challengeEnded}
            />
          </div>
          <div className="split-right">
            <CodeEditor
              code={code} setCode={setCode}
              language={language} setLanguage={setLanguage}
              puzzleInput={puzzleInput}
              executionOutput={executionOutput} setExecutionOutput={setExecutionOutput}
              isExecuting={isExecuting} setIsExecuting={setIsExecuting}
              disabled={challengeEnded}
              starterTemplates={question?.starterTemplates}
            />
          </div>
        </main>
      )}
      {resultsModal && <ResultsModal result={resultsModal} onClose={() => setResultsModal(null)} />}
      {challengeEnded && !resultsModal && (
        <div className="modal-backdrop">
          <div className="modal-card ended-modal">
            <div className="ended-icon">⏰</div>
            <h2 className="ended-title">Challenge Ended</h2>
            <p className="ended-sub">Time's up! The 60-minute window has closed.</p>
            <button className="btn-primary" onClick={() => window.location.reload()}>Try Again</button>
          </div>
        </div>
      )}
    </div>
  );
}
