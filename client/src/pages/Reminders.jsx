import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import * as reminderService from '../services/reminderService';
import { FiBell, FiPlus, FiTrash2 } from 'react-icons/fi';

const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    message: '',
    remindAt: '',
    type: 'study-session',
  });

  const fetchReminders = async () => {
    try {
      const res = await reminderService.getReminders();
      if (res.success) setReminders(res.data);
    } catch (err) {
      console.error('Failed to fetch reminders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await reminderService.createReminder(formData);
      setShowModal(false);
      setFormData({ message: '', remindAt: '', type: 'study-session' });
      fetchReminders();
    } catch (err) {
      alert('Error creating reminder');
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await reminderService.markReminderRead(id);
      fetchReminders();
    } catch (err) {
      alert('Failed to update reminder');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this reminder?')) {
      try {
        await reminderService.deleteReminder(id);
        fetchReminders();
      } catch (err) {
        alert('Failed to delete reminder');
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
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Study Reminders</h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">In-app notifications for upcoming sessions, task deadlines, and exam dates.</p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
            >
              <FiPlus className="w-5 h-5" /> Add Reminder
            </button>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-500">Loading reminders...</div>
          ) : reminders.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm">
              <FiBell className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Reminders Active</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Background cron job creates reminders automatically for upcoming tasks and exams.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {reminders.map((rem) => (
                <div
                  key={rem._id}
                  className={`p-5 rounded-3xl bg-white dark:bg-slate-900/80 border shadow-sm transition-all flex items-center justify-between ${
                    rem.status === 'sent' ? 'border-slate-200 dark:border-slate-800 opacity-60' : 'border-indigo-500/30'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
                        rem.type === 'exam'
                          ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                          : rem.type === 'task'
                          ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                          : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                      }`}
                    >
                      <FiBell className="w-5 h-5" />
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{rem.message}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Scheduled: {new Date(rem.remindAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {rem.status === 'pending' && (
                      <button
                        onClick={() => handleMarkRead(rem._id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20"
                      >
                        Mark Read
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(rem._id)}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Add Reminder Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl text-slate-900 dark:text-white">
            <h2 className="text-2xl font-bold mb-6">Create Study Reminder</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Reminder Message</label>
                <input
                  type="text"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="e.g. Review Data Structures trees algorithm"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Remind Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.remindAt}
                  onChange={(e) => setFormData({ ...formData, remindAt: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Reminder Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                >
                  <option value="study-session">Study Session</option>
                  <option value="task">Task Deadline</option>
                  <option value="exam">Exam Alert</option>
                </select>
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
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reminders;
