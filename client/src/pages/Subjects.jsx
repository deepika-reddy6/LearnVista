import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import * as subjectService from '../services/subjectService';
import { FiPlus, FiBook, FiClock, FiCalendar, FiTrash2, FiEdit2 } from 'react-icons/fi';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    subjectName: '',
    examDate: '',
    priorityLevel: 'medium',
    totalStudyHoursNeeded: 30,
    availableDailyHours: 2,
  });

  const fetchSubjects = async () => {
    try {
      const res = await subjectService.getSubjects();
      if (res.success) setSubjects(res.data);
    } catch (err) {
      console.error('Failed to fetch subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleOpenModal = (subject = null) => {
    if (subject) {
      setEditingId(subject._id);
      setFormData({
        subjectName: subject.subjectName,
        examDate: subject.examDate ? new Date(subject.examDate).toISOString().split('T')[0] : '',
        priorityLevel: subject.priorityLevel,
        totalStudyHoursNeeded: subject.totalStudyHoursNeeded,
        availableDailyHours: subject.availableDailyHours,
      });
    } else {
      setEditingId(null);
      setFormData({
        subjectName: '',
        examDate: '',
        priorityLevel: 'medium',
        totalStudyHoursNeeded: 30,
        availableDailyHours: 2,
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await subjectService.updateSubject(editingId, formData);
      } else {
        await subjectService.createSubject(formData);
      }
      setShowModal(false);
      fetchSubjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving subject');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this subject?')) {
      try {
        await subjectService.deleteSubject(id);
        fetchSubjects();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete subject');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Academic Subjects</h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                Manage your course subjects, exam dates, priorities, and daily target study hours.
              </p>
            </div>

            <button
              onClick={() => handleOpenModal()}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
            >
              <FiPlus className="w-5 h-5" /> Add Subject
            </button>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-500">Loading subjects...</div>
          ) : subjects.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm">
              <FiBook className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Subjects Added Yet</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Add your academic subjects to start generating AI study schedules.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subjects.map((sub) => (
                <div
                  key={sub._id}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-400 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{sub.subjectName}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          sub.priorityLevel === 'high'
                            ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                            : sub.priorityLevel === 'medium'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        }`}
                      >
                        {sub.priorityLevel}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400 mb-6">
                      <div className="flex items-center gap-2">
                        <FiCalendar className="text-indigo-600 dark:text-indigo-400" />
                        <span>Exam: {new Date(sub.examDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiClock className="text-purple-600 dark:text-purple-400" />
                        <span>Available: {sub.availableDailyHours} hrs/day</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiBook className="text-emerald-600 dark:text-emerald-400" />
                        <span>Target: {sub.totalStudyHoursNeeded} total hrs needed</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20">
                      Countdown: {sub.daysUntilExam} Days
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenModal(sub)}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(sub._id)}
                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-colors"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Subject Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl text-slate-900 dark:text-white">
            <h2 className="text-2xl font-bold mb-6">
              {editingId ? 'Edit Subject' : 'Add New Subject'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Subject Name</label>
                <input
                  type="text"
                  required
                  value={formData.subjectName}
                  onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
                  placeholder="e.g. Data Structures"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Exam Date</label>
                <input
                  type="date"
                  required
                  value={formData.examDate}
                  onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Priority Level</label>
                <select
                  value={formData.priorityLevel}
                  onChange={(e) => setFormData({ ...formData, priorityLevel: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Daily Study Hrs</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={formData.availableDailyHours}
                    onChange={(e) => setFormData({ ...formData, availableDailyHours: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Total Target Hrs</label>
                  <input
                    type="number"
                    value={formData.totalStudyHoursNeeded}
                    onChange={(e) => setFormData({ ...formData, totalStudyHoursNeeded: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-2xl bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-600/30"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subjects;
