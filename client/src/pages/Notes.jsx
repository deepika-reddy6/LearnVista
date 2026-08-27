import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import * as noteService from '../services/noteService';
import * as subjectService from '../services/subjectService';
import { FiCpu, FiTrash2 } from 'react-icons/fi';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summarizing, setSummarizing] = useState(false);
  const [activeNote, setActiveNote] = useState(null);

  const [formData, setFormData] = useState({
    subjectId: '',
    title: '',
    originalContent: '',
  });

  const fetchData = async () => {
    try {
      const [noteRes, subRes] = await Promise.all([
        noteService.getNotes(),
        subjectService.getSubjects(),
      ]);
      if (noteRes.success) setNotes(noteRes.data);
      if (subRes.success) setSubjects(subRes.data);
    } catch (err) {
      console.error('Error loading notes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSummarize = async (e) => {
    e.preventDefault();
    if (!formData.subjectId || !formData.title || !formData.originalContent) {
      return alert('Please fill in all fields');
    }

    setSummarizing(true);
    try {
      const res = await noteService.summarizeAINote(formData);
      if (res.success && res.data) {
        setActiveNote(res.data);
        fetchData();
        setFormData({ subjectId: '', title: '', originalContent: '' });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to summarize notes');
    } finally {
      setSummarizing(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this note?')) {
      try {
        await noteService.deleteNote(id);
        if (activeNote?._id === id) setActiveNote(null);
        fetchData();
      } catch (err) {
        alert('Failed to delete note');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 text-pink-600 dark:text-pink-400 text-xs font-bold mb-2 border border-pink-500/20">
              <FiCpu className="w-3.5 h-3.5" /> AI Note Summarizer
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Study Notes & AI Summaries</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Transform lecture notes into bullet points, key vocabulary terms, and revision guides.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Summarize Form */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Create & Summarize Note</h2>

              <form onSubmit={handleSummarize} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Subject</label>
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
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Note Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. CPU Scheduling Algorithms"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Raw Lecture Content</label>
                  <textarea
                    rows="6"
                    required
                    value={formData.originalContent}
                    onChange={(e) => setFormData({ ...formData, originalContent: e.target.value })}
                    placeholder="Paste lecture notes, textbook chapters, or study material here..."
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={summarizing}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-pink-600/30 transition-all disabled:opacity-50"
                >
                  {summarizing ? 'Summarizing with AI...' : 'Summarize & Save Note'}
                </button>
              </form>
            </div>

            {/* Right 2 Columns: Saved Notes & Active Summary View */}
            <div className="lg:col-span-2 space-y-6">
              {activeNote && (
                <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-indigo-500/30 shadow-sm space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                        {activeNote.subjectId?.subjectName || 'Subject'}
                      </span>
                      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">{activeNote.title}</h2>
                    </div>

                    <button
                      onClick={() => handleDelete(activeNote._id)}
                      className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>

                  {activeNote.aiSummary && (
                    <div className="p-5 rounded-2xl bg-indigo-500/5 dark:bg-indigo-950/20 border border-indigo-500/20">
                      <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        ✨ AI Concise Executive Summary
                      </h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                        {activeNote.aiSummary}
                      </p>
                    </div>
                  )}

                  {activeNote.importantPoints?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">
                        📌 Important Core Takeaways
                      </h4>
                      <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        {activeNote.importantPoints.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2.5 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800/60">
                            <span className="text-purple-600 dark:text-purple-400 font-bold">•</span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeNote.keyTerms?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider mb-2">
                        🔑 Key Vocabulary & Technical Terms
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {activeNote.keyTerms.map((term, i) => (
                          <span key={i} className="px-3.5 py-1.5 rounded-xl bg-pink-500/10 text-pink-700 dark:text-pink-300 border border-pink-500/20 text-xs font-bold shadow-xs">
                            {term}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeNote.revisionPoints?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">
                        🎯 Exam Revision Guidance
                      </h4>
                      <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 bg-emerald-500/5 dark:bg-emerald-950/10 p-4 rounded-2xl border border-emerald-500/20">
                        {activeNote.revisionPoints.map((rev, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <span className="text-emerald-500 font-bold">✓</span>
                            <span>{rev}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeNote.originalContent && (
                    <details className="pt-2">
                      <summary className="text-xs font-bold text-slate-500 dark:text-slate-400 cursor-pointer hover:text-indigo-600 transition-colors">
                        View Raw Original Note Text
                      </summary>
                      <div className="mt-3 p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
                        {activeNote.originalContent}
                      </div>
                    </details>
                  )}
                </div>
              )}

              {/* Saved Notes Feed */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Saved Study Notes ({notes.length})</h2>

                {notes.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No notes saved yet.</p>
                ) : (
                  <div className="space-y-3">
                    {notes.map((note) => (
                      <div
                        key={note._id}
                        onClick={() => setActiveNote(note)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          activeNote?._id === note._id
                            ? 'bg-indigo-50 dark:bg-indigo-950/20 border-indigo-500'
                            : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                            {note.subjectId?.subjectName}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{note.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                            {note.aiSummary || note.originalContent}
                          </p>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(note._id);
                          }}
                          className="p-2 rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Notes;
