import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import QuizQuestion from '../components/QuizQuestion';

const QuizGenerator = () => {
  const location = useLocation();

  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [quizType, setQuizType] = useState('mcq');
  const [numQuestions, setNumQuestions] = useState(10);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 'config' | 'play' | 'results'
  const [gameState, setGameState] = useState('config');
  const [quizId, setQuizId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);

  // Use a ref to avoid stale closures in timer
  const submitRef = useRef(null);
  const nextRef = useRef(null);

  // ── Fetch documents on mount ────────────────────────────────────────────────
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await api.get('/documents/');
        const docs = Array.isArray(response.data) ? response.data : [];
        setDocuments(docs);
        const passedDocId = location.state?.docId;
        if (passedDocId) {
          setSelectedDocId(passedDocId);
        } else if (docs.length > 0) {
          setSelectedDocId(docs[0].id || docs[0]._id || '');
        }
      } catch (err) {
        console.error('Failed to fetch documents:', err);
        setError('Could not retrieve uploaded documents.');
      } finally {
        setIsLoadingDocs(false);
      }
    };
    fetchDocuments();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Submit quiz ─────────────────────────────────────────────────────────────
  const handleSubmitQuiz = useCallback(async (answersSnapshot, questionsSnapshot, quizIdSnapshot) => {
    setIsSubmitting(true);
    setError('');
    const formattedAnswers = questionsSnapshot.map((q) => ({
      question_id: q.id,
      answer: answersSnapshot[q.id] || '',
    }));
    try {
      const response = await api.post('/quiz/submit', {
        quiz_id: quizIdSnapshot,
        answers: formattedAnswers,
      });
      setResults(response.data);
      setGameState('results');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to score quiz.');
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  // ── Keep refs up to date so the timer can call latest versions ─────────────
  const userAnswersRef = useRef(userAnswers);
  const questionsRef = useRef(questions);
  const quizIdRef = useRef(quizId);
  useEffect(() => { userAnswersRef.current = userAnswers; }, [userAnswers]);
  useEffect(() => { questionsRef.current = questions; }, [questions]);
  useEffect(() => { quizIdRef.current = quizId; }, [quizId]);

  // ── Move to next question ───────────────────────────────────────────────────
  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev < questionsRef.current.length - 1) {
        setTimeLeft(30);
        return prev + 1;
      } else {
        handleSubmitQuiz(userAnswersRef.current, questionsRef.current, quizIdRef.current);
        return prev;
      }
    });
  }, [handleSubmitQuiz]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev > 0) { setTimeLeft(30); return prev - 1; }
      return prev;
    });
  }, []);

  // ── Timer ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (gameState !== 'play') return;
    if (timeLeft <= 0) {
      handleNext();
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, gameState, handleNext]);

  // ── Generate quiz ───────────────────────────────────────────────────────────
  const handleGenerateQuiz = async () => {
    if (!selectedDocId) { setError('Please select a document first.'); return; }
    setIsGenerating(true);
    setError('');
    try {
      const response = await api.post('/quiz/generate', {
        document_id: selectedDocId,
        quiz_type: quizType,
        num_questions: numQuestions,
      });
      const data = response.data;
      const qs = Array.isArray(data.questions) ? data.questions : [];
      if (qs.length === 0) throw new Error('No questions returned from AI.');
      setQuizId(data.quiz_id || data._id || data.id || '');
      setQuestions(qs);
      setCurrentIndex(0);
      setUserAnswers({});
      setResults(null);
      setGameState('play');
      setTimeLeft(30);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to generate quiz.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswerSelect = (answer) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questions[currentIndex]?.id]: answer,
    }));
  };

  const handleRetake = () => {
    setGameState('config');
    setResults(null);
    setQuestions([]);
    setUserAnswers({});
    setCurrentIndex(0);
  };

  const handleDownload = () => {
    if (!results) return;
    let content = `StudyBuddy AI Quiz Results\n`;
    content += `Score: ${results.score}/${questions.length} (${results.percentage}%)\n`;
    content += `Date: ${new Date().toLocaleDateString()}\n\n${'='.repeat(40)}\n\n`;
    (results.results || []).forEach((res, idx) => {
      const q = questions.find((item) => item.id === res.question_id);
      content += `Q${idx + 1}: ${q?.question || ''}\n`;
      content += `Your Answer: ${res.user_answer || '(No answer)'}\n`;
      content += `Correct: ${res.correct_answer}\n`;
      content += `Verdict: ${res.correct ? '✓ Correct' : '✗ Incorrect'}\n`;
      content += `Explanation: ${res.explanation}\n\n${'-'.repeat(40)}\n\n`;
    });
    const el = document.createElement('a');
    el.href = URL.createObjectURL(new Blob([content], { type: 'text/plain' }));
    el.download = `quiz_results_${(quizId || 'download').slice(-6)}.txt`;
    document.body.appendChild(el);
    el.click();
    document.body.removeChild(el);
  };

  const getPctColor = (pct) => {
    if (pct >= 70) return 'text-success border-success/30 bg-success/5';
    if (pct >= 50) return 'text-warning border-warning/30 bg-warning/5';
    return 'text-error border-error/30 bg-error/5';
  };

  const currentQuestion = questions[currentIndex] || null;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-page-enter">

      {/* ── CONFIG STATE ─────────────────────────────────────── */}
      {gameState === 'config' && (
        <div className="bg-card border border-border rounded-2xl p-8 shadow-md">
          <h2 className="text-xl font-bold text-text-primary mb-6 text-left">Configure Practice Quiz</h2>

          {error && (
            <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
              <span>⚠️</span> <span>{error}</span>
            </div>
          )}

          <div className="space-y-6 text-left">
            {/* Document select */}
            <div className="flex flex-col">
              <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Select Study Material</label>
              {isLoadingDocs ? (
                <div className="bg-surface border border-border rounded-xl px-4 py-3 flex items-center justify-between">
                  <span className="text-xs text-muted">Loading documents...</span>
                  <LoadingSpinner size="sm" />
                </div>
              ) : documents.length === 0 ? (
                <div className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-muted">
                  📭 No documents found. Please <a href="/upload" className="text-primary underline">upload a PDF</a> first.
                </div>
              ) : (
                <select
                  value={selectedDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-semibold"
                >
                  {documents.map((doc) => (
                    <option key={doc.id || doc._id} value={doc.id || doc._id}>
                      📄 {doc.filename || 'Untitled Document'}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Quiz Type */}
            <div className="flex flex-col">
              <label className="text-xs font-bold text-muted uppercase tracking-wider mb-3">Quiz Format</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { value: 'mcq', label: '🔤 Multiple Choice' },
                  { value: 'true_false', label: '✅ True / False' },
                  { value: 'short_answer', label: '✍️ Short Answer' },
                ].map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setQuizType(t.value)}
                    className={`px-4 py-3 border rounded-xl text-xs font-bold transition-all ${
                      quizType === t.value
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-surface text-muted hover:text-text-primary'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Num Questions */}
            <div className="flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-muted uppercase tracking-wider">Number of Questions</label>
                <span className="text-sm font-extrabold text-primary">{numQuestions} Questions</span>
              </div>
              <input
                type="range" min="5" max="20" value={numQuestions}
                onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                className="w-full h-1.5 bg-border rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            <button
              onClick={handleGenerateQuiz}
              disabled={isGenerating || !selectedDocId || documents.length === 0}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-primary/25 disabled:opacity-40 flex items-center justify-center space-x-2"
            >
              {isGenerating ? (
                <><LoadingSpinner size="sm" color="text-white" /><span>Generating Quiz with AI...</span></>
              ) : (
                <span>⚡ Generate Practice Quiz</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ── PLAY STATE ───────────────────────────────────────── */}
      {gameState === 'play' && currentQuestion && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between text-sm font-semibold text-muted bg-card border border-border rounded-xl px-5 py-3">
            <span>
              Question <span className="text-text-primary font-bold">{currentIndex + 1}</span> of {questions.length}
            </span>
            <div className="flex items-center space-x-1.5">
              <span>⏱️</span>
              <span className={`font-mono font-bold ${timeLeft < 10 ? 'text-error animate-pulse' : 'text-accent'}`}>
                {timeLeft}s
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          {error && (
            <div className="p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}

          <QuizQuestion
            questionObj={currentQuestion}
            selectedAnswer={userAnswers[currentQuestion.id]}
            onSelectAnswer={handleAnswerSelect}
          />

          {/* Nav buttons */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="bg-card border border-border text-muted hover:text-text-primary px-5 py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-40"
            >
              ← Previous
            </button>
            <button
              onClick={handleNext}
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-md shadow-primary/20 flex items-center space-x-2"
            >
              {isSubmitting ? (
                <><LoadingSpinner size="sm" color="text-white" /><span>Submitting...</span></>
              ) : currentIndex === questions.length - 1 ? (
                <span>Submit Quiz ✓</span>
              ) : (
                <span>Next →</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ── RESULTS STATE ────────────────────────────────────── */}
      {gameState === 'results' && results && (
        <div className="space-y-8 text-left">
          <div className={`border rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-lg ${getPctColor(results.percentage)}`}>
            <span className="text-5xl mb-4">🏆</span>
            <h2 className="text-2xl font-bold mb-1">Quiz Completed!</h2>
            <p className="text-sm font-medium mb-6 opacity-75">Here is how you scored on this module.</p>
            <div className="text-5xl font-black mb-1">{results.percentage}%</div>
            <div className="text-sm font-bold opacity-80 mb-6">
              Score: {results.score} / {questions.length} Correct
            </div>
            <div className="flex space-x-3 w-full max-w-sm">
              <button
                onClick={handleRetake}
                className="flex-1 bg-primary hover:bg-primary/95 text-white font-bold py-3 rounded-xl transition-all shadow-md shadow-primary/20"
              >
                Retake Quiz
              </button>
              <button
                onClick={handleDownload}
                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-text-primary font-bold py-3 rounded-xl transition-all"
              >
                Download Results
              </button>
            </div>
          </div>

          {/* Review */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-text-primary">Review Answers</h3>
            {(results.results || []).map((res) => {
              const qObj = questions.find((item) => item.id === res.question_id);
              if (!qObj) return null;
              return (
                <QuizQuestion
                  key={res.question_id}
                  questionObj={qObj}
                  revealResult={true}
                  userAnswer={res.user_answer}
                  selectedAnswer={res.user_answer}
                  onSelectAnswer={() => {}}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizGenerator;
