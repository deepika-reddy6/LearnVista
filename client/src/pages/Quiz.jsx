import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import * as quizService from '../services/quizService';
import * as subjectService from '../services/subjectService';
import { FiCpu, FiAward, FiRotateCcw } from 'react-icons/fi';

const Quiz = () => {
  const [subjects, setSubjects] = useState([]);
  const [history, setHistory] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [evaluatedResult, setEvaluatedResult] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    subjectId: '',
    topic: '',
    difficulty: 'medium',
    numberOfQuestions: 5,
  });

  const fetchData = async () => {
    try {
      const [subRes, histRes] = await Promise.all([
        subjectService.getSubjects(),
        quizService.getQuizHistory(),
      ]);
      if (subRes.success) setSubjects(subRes.data);
      if (histRes.success) setHistory(histRes.data);
    } catch (err) {
      console.error('Error loading quiz data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerateQuiz = async (e) => {
    e.preventDefault();
    if (!formData.subjectId) return alert('Select a subject');

    setGenerating(true);
    setEvaluatedResult(null);
    setUserAnswers({});

    try {
      const res = await quizService.generateAIQuiz(formData);
      if (res.success && res.data) {
        setActiveQuiz(res.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate AI Quiz');
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectAnswer = (questionId, option) => {
    setUserAnswers({
      ...userAnswers,
      [questionId]: option,
    });
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;

    setSubmitting(true);
    try {
      const res = await quizService.submitQuiz({
        quizId: activeQuiz.quizId || activeQuiz._id,
        answers: userAnswers,
      });

      if (res.success && res.data) {
        setEvaluatedResult(res.data);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting quiz');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-bold mb-2 border border-purple-500/20">
              <FiCpu className="w-3.5 h-3.5" /> Active Recall AI Engine
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">AI Quiz Generator</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Test your knowledge with intelligent multiple-choice quizzes and explanations.</p>
          </div>

          {/* Generator Form */}
          {!activeQuiz && (
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm max-w-2xl">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Generate Practice Quiz</h2>

              <form onSubmit={handleGenerateQuiz} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Target Subject</label>
                  <select
                    required
                    value={formData.subjectId}
                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  >
                    <option value="">Select a Subject...</option>
                    {subjects.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.subjectName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Quiz Topic (Optional)</label>
                  <input
                    type="text"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    placeholder="e.g. Binary Search Trees & Traversal"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Difficulty</label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">No. of Questions</label>
                    <select
                      value={formData.numberOfQuestions}
                      onChange={(e) => setFormData({ ...formData, numberOfQuestions: Number(e.target.value) })}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none"
                    >
                      <option value={3}>3 Questions</option>
                      <option value={5}>5 Questions</option>
                      <option value={10}>10 Questions</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={generating}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-purple-600/30 transition-all disabled:opacity-50"
                >
                  {generating ? 'Generating Quiz Questions...' : 'Generate AI Quiz'}
                </button>
              </form>
            </div>
          )}

          {/* Active Quiz View */}
          {activeQuiz && !evaluatedResult && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex items-center justify-between p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{activeQuiz.title}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Total Questions: {activeQuiz.questions.length}</p>
                </div>
                <button
                  onClick={() => setActiveQuiz(null)}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-6">
                {activeQuiz.questions.map((q, idx) => (
                  <div key={q._id} className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {idx + 1}. {q.question}
                    </h3>

                    <div className="space-y-2">
                      {q.options.map((opt) => {
                        const isSelected = userAnswers[q._id] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectAnswer(q._id, opt)}
                            className={`w-full text-left p-4 rounded-2xl border text-sm font-medium transition-all ${
                              isSelected
                                ? 'bg-indigo-500/10 dark:bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-white shadow-md'
                                : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-700'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSubmitQuiz}
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base shadow-xl shadow-emerald-600/30 transition-all"
              >
                {submitting ? 'Evaluating Quiz...' : 'Submit Quiz & View Score'}
              </button>
            </div>
          )}

          {/* Evaluated Quiz Score View */}
          {evaluatedResult && (
            <div className="space-y-6 max-w-3xl">
              <div className="p-8 rounded-3xl bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 text-white border border-indigo-500/30 text-center shadow-xl">
                <FiAward className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                <h2 className="text-3xl font-extrabold text-white">Quiz Score: {evaluatedResult.percentage}%</h2>
                <p className="text-slate-200 mt-2">
                  You scored <span className="font-bold text-amber-300">{evaluatedResult.score}</span> out of{' '}
                  <span className="font-bold">{evaluatedResult.totalQuestions}</span> questions correctly.
                </p>

                <button
                  onClick={() => {
                    setActiveQuiz(null);
                    setEvaluatedResult(null);
                  }}
                  className="mt-6 px-6 py-2.5 rounded-xl bg-white text-indigo-900 font-bold text-sm shadow-lg inline-flex items-center gap-2"
                >
                  <FiRotateCcw className="w-4 h-4" /> Take Another Quiz
                </button>
              </div>

              <div className="space-y-6">
                {evaluatedResult.questions.map((q, idx) => {
                  const isCorrect = q.selectedAnswer?.trim().toLowerCase() === q.correctAnswer?.trim().toLowerCase();
                  return (
                    <div
                      key={q._id}
                      className={`p-6 rounded-3xl border shadow-sm space-y-3 ${
                        isCorrect
                          ? 'bg-emerald-500/5 dark:bg-emerald-950/10 border-emerald-500/30'
                          : 'bg-red-500/5 dark:bg-red-950/10 border-red-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Question {idx + 1}</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${isCorrect ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/20 text-red-600 dark:text-red-400'}`}>
                          {isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{q.question}</h3>

                      <div className="text-sm space-y-1">
                        <p className="text-slate-700 dark:text-slate-300">
                          Your Answer: <span className={isCorrect ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-600 dark:text-red-400 font-bold'}>{q.selectedAnswer || 'None'}</span>
                        </p>
                        {!isCorrect && (
                          <p className="text-slate-700 dark:text-slate-300">
                            Correct Answer: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{q.correctAnswer}</span>
                          </p>
                        )}
                      </div>

                      {q.explanation && (
                        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950/60 text-xs text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* History List */}
          {!activeQuiz && history.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm max-w-4xl">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quiz History</h2>
              <div className="space-y-3">
                {history.map((h) => (
                  <div key={h._id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{h.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Taken: {new Date(h.takenAt).toLocaleDateString()}</p>
                    </div>
                    <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                      {h.score} / {h.totalQuestions}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Quiz;
