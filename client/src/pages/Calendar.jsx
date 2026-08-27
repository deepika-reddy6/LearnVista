import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import API from '../services/api';
import { FiCalendar, FiClock, FiBookOpen, FiCheckSquare } from 'react-icons/fi';

const Calendar = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await API.get('/calendar');
        if (res.data.success) setEvents(res.data.data);
      } catch (err) {
        console.error('Failed to fetch calendar events:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Study Calendar</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Unified interactive calendar displaying study sessions, task deadlines, and exams.</p>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-500">Loading calendar...</div>
          ) : events.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm">
              <FiCalendar className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Academic Events Scheduled</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Generate AI study schedules or add subjects to populate your study calendar.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className={`p-6 rounded-3xl bg-white dark:bg-slate-900/80 border shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    event.type === 'exam'
                      ? 'border-red-500/40 bg-red-500/5 dark:bg-red-950/10'
                      : event.type === 'task'
                      ? 'border-indigo-500/30'
                      : 'border-purple-500/30'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold ${
                        event.type === 'exam'
                          ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                          : event.type === 'task'
                          ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                          : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                      }`}
                    >
                      {event.type === 'exam' ? <FiBookOpen /> : event.type === 'task' ? <FiCheckSquare /> : <FiClock />}
                    </div>

                    <div>
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {event.type}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{event.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Date: {new Date(event.date).toLocaleDateString()} {event.startTime ? `• ${event.startTime} - ${event.endTime}` : ''}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      event.status === 'completed'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {event.status || 'scheduled'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Calendar;
