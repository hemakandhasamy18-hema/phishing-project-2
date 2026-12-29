import { useEffect, useState, useRef } from 'react';
import { api } from '../services/api';

const QUIZ_DURATION_SECONDS = 300; // 5 minutes

export const QuizPage = () => {
  const [questions, setQuestions] = useState([]);
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION_SECONDS);
  const [result, setResult] = useState(null);
  const [review, setReview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const submittedRef = useRef(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.getQuestions();
        setQuestions(res.questions || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (!started || result) return;
    if (timeLeft <= 0 && !submittedRef.current) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
  }, [started, timeLeft, result]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const handleSelectOption = (questionId, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleStart = () => {
    setStarted(true);
    setResult(null);
    setReview([]);
    setAnswers({});
    setCurrentIdx(0);
    setTimeLeft(QUIZ_DURATION_SECONDS);
    submittedRef.current = false;
  };

  const handleSubmit = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError('');
    try {
      const formatted = questions.map((q) => ({
        questionId: q._id,
        selectedOption: answers[q._id] !== undefined ? answers[q._id] : -1,
      }));
      const timeTaken = QUIZ_DURATION_SECONDS - timeLeft;
      const res = await api.submitQuiz({ answers: formatted, timeTaken });
      setResult(res.result);
      setReview(res.review || []);
    } catch (err) {
      setError(err.message);
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="card">Loading quiz questions...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Cybersecurity Awareness Quiz</h1>
          <p>Evaluate your phishing detection skills against real-world scenarios.</p>
        </div>
        {started && !result && (
          <div className="user-pill" style={{ fontWeight: 700, color: timeLeft < 60 ? 'var(--risk-high)' : 'var(--accent-cyan)' }}>
            ⏱️ {formatTime(timeLeft)}
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {questions.length === 0 ? (
        <div className="card">
          No quiz questions are available yet. Run <code>npm run seed</code> inside the <code>server/</code> folder.
        </div>
      ) : !started ? (
        <div className="card" style={{ maxWidth: 680 }}>
          <h2 style={{ marginBottom: 10 }}>Ready to Test Your Instincts?</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>
            You will answer <strong>{questions.length} multiple-choice questions</strong> covering email phishing,
            URL safety, social engineering, and password security. You have <strong>5 minutes</strong>.
          </p>
          <button className="btn btn-primary" onClick={handleStart}>
            Start Timed Quiz
          </button>
        </div>
      ) : result ? (
        <div>
          <div className="card" style={{ marginBottom: 24, textAlign: 'center' }}>
            <div className="stat-label">Quiz Completed</div>
            <div className="stat-value" style={{ fontSize: '3rem', margin: '8px 0' }}>
              {result.percentage}%
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              You scored <strong>{result.score} / {result.totalQuestions}</strong> in <strong>{result.timeTaken}s</strong>.
            </p>
            <button className="btn btn-primary" onClick={handleStart}>
              Retake Quiz
            </button>
          </div>

          <h3 style={{ marginBottom: 14 }}>Answer Review & Explanations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {review.map((item, idx) => (
              <div key={item.questionId} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 10 }}>
                  <strong>Q{idx + 1}. {item.question}</strong>
                  <span className={`risk-badge ${item.isCorrect ? 'risk-low' : 'risk-high'}`}>
                    {item.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                <div style={{ fontSize: '0.9rem', marginBottom: 8 }}>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Your answer: </span>
                    {item.selectedOption >= 0 ? item.options[item.selectedOption] : 'Not answered'}
                  </div>
                  <div style={{ color: 'var(--risk-low)', marginTop: 4 }}>
                    <strong>Correct answer:</strong> {item.options[item.correctAnswer]}
                  </div>
                </div>
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  {item.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span className="role-tag">{questions[currentIdx].category}</span>
          </div>

          <div className="score-bar-track" style={{ marginBottom: 20 }}>
            <div
              className="score-bar-fill"
              style={{
                width: `${((currentIdx + 1) / questions.length) * 100}%`,
                background: 'var(--accent-gradient)',
              }}
            />
          </div>

          <h3 style={{ marginBottom: 18, lineHeight: 1.4 }}>{questions[currentIdx].question}</h3>

          <div>
            {questions[currentIdx].options.map((opt, idx) => {
              const selected = answers[questions[currentIdx]._id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`quiz-option ${selected ? 'selected' : ''}`}
                  onClick={() => handleSelectOption(questions[currentIdx]._id, idx)}
                >
                  <strong style={{ color: 'var(--accent-cyan)' }}>{String.fromCharCode(65 + idx)}.</strong>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22, gap: 12 }}>
            <button
              className="btn btn-secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
            >
              Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button className="btn btn-primary" onClick={() => setCurrentIdx((i) => i + 1)}>
                Next Question
              </button>
            ) : (
              <button className="btn btn-primary" disabled={submitting} onClick={handleSubmit}>
                {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
