import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import * as studyPlanService from '../services/studyPlanService';
import * as subjectService from '../services/subjectService';
import {
  FiCpu,
  FiCheckCircle,
  FiClock,
  FiCalendar,
  FiTrash2,
  FiLayers,
  FiList,
  FiTrendingUp,
  FiBookOpen,
  FiZap,
} from 'react-icons/fi';

const StudyPlan = () => {
  const [studyPlans, setStudyPlans] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [daysToGenerate, setDaysToGenerate] = useState(7);
  const [targetSubjectId, setTargetSubjectId] = useState('all');
  const [viewMode, setViewMode] = useState('roadmap'); // 'roadmap' or 'list'
  const [filterSubject, setFilterSubject] = useState('all');

  const fetchStudyPlans = async () => {
    try {
      const res = await studyPlanService.getStudyPlans();
      if (res.success) setStudyPlans(res.data);
    } catch (err) {
      console.error('Failed to fetch study plans:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await subjectService.getSubjects();
      if (res.success) setAllSubjects(res.data);
    } catch (err) {
      console.error('Failed to fetch subjects:', err);
    }
  };

  useEffect(() => {
    fetchStudyPlans();
    fetchSubjects();
  }, []);

  const handleGenerateAISchedule = async () => {
    setGenerating(true);
    try {
      const payload = { days: daysToGenerate };
      if (targetSubjectId !== 'all') {
        payload.subjectIds = [targetSubjectId];
      }
      const res = await studyPlanService.generateAISchedule(payload);
      if (res.success) {
        alert(res.message);
        fetchStudyPlans();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate AI schedule');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    try {
      await studyPlanService.updateStudyPlan(id, { status: nextStatus });
      fetchStudyPlans();
    } catch (err) {
      alert('Failed to update session status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this study session?')) {
      try {
        await studyPlanService.deleteStudyPlan(id);
        fetchStudyPlans();
      } catch (err) {
        alert('Failed to delete session');
      }
    }
  };

  // Extract unique subjects for filtering
  const uniqueSubjects = useMemo(() => {
    const map = new Map();
    studyPlans.forEach((plan) => {
      if (plan.subjectId) {
        map.set(plan.subjectId._id || plan.subjectId, plan.subjectId.subjectName || 'Subject');
      }
    });
    return Array.from(map.entries());
  }, [studyPlans]);

  // Filtered study plans
  const filteredPlans = useMemo(() => {
    if (filterSubject === 'all') return studyPlans;
    return studyPlans.filter((p) => (p.subjectId?._id || p.subjectId) === filterSubject);
  }, [studyPlans, filterSubject]);

  // Group filtered study plans by day chronologically
  const groupedByDay = useMemo(() => {
    if (!filteredPlans.length) return [];

    const dateMap = new Map();
    filteredPlans.forEach((plan) => {
      let dateKey = '';
      if (plan.scheduledDate) {
        const d = new Date(plan.scheduledDate);
        const year = d.getUTCFullYear();
        const month = String(d.getUTCMonth() + 1).padStart(2, '0');
        const day = String(d.getUTCDate()).padStart(2, '0');
        dateKey = `${year}-${month}-${day}`;
      } else {
        dateKey = new Date().toISOString().split('T')[0];
      }

      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, []);
      }
      dateMap.get(dateKey).push(plan);
    });

    const sortedDates = Array.from(dateMap.keys()).sort();

    return sortedDates.map((dateStr, idx) => {
      const sessions = dateMap.get(dateStr);
      const totalMins = sessions.reduce((acc, s) => acc + (s.durationMinutes || 60), 0);
      const completedMins = sessions
        .filter((s) => s.status === 'completed')
        .reduce((acc, s) => acc + (s.durationMinutes || 60), 0);
      const totalHours = (totalMins / 60).toFixed(1);
      const completedHours = (completedMins / 60).toFixed(1);
      const completedCount = sessions.filter((s) => s.status === 'completed').length;
      const progressPct = sessions.length ? Math.round((completedCount / sessions.length) * 100) : 0;

      const [y, m, d] = dateStr.split('-').map(Number);
      const dateObj = new Date(Date.UTC(y, m - 1, d));
      const formattedDate = dateObj.toLocaleDateString(undefined, {
        timeZone: 'UTC',
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      return {
        dayNumber: idx + 1,
        dateStr,
        formattedDate,
        sessions,
        totalMins,
        totalHours,
        completedHours,
        completedCount,
        progressPct,
      };
    });
  }, [filteredPlans]);

  // Overall Statistics
  const overallStats = useMemo(() => {
    const totalDays = groupedByDay.length;
    const totalSessions = filteredPlans.length;
    const completedSessions = filteredPlans.filter((p) => p.status === 'completed').length;
    const totalMins = filteredPlans.reduce((acc, s) => acc + (s.durationMinutes || 60), 0);
    const totalHours = (totalMins / 60).toFixed(1);
    const overallProgress = totalSessions ? Math.round((completedSessions / totalSessions) * 100) : 0;

    return {
      totalDays,
      totalSessions,
      completedSessions,
      totalHours,
      overallProgress,
    };
  }, [groupedByDay, filteredPlans]);

  const getPriorityBadgeClass = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20';
      case 'medium':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'low':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          {/* Header Banner */}
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-3 border border-indigo-500/20">
                <FiCpu className="w-3.5 h-3.5" /> Active Recall AI Scheduler
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Day-by-Day Study Plan</h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 max-w-xl">
                Structured daily breakdown detailing exact study hours, topics, and sessions for Day 1, Day 2, and beyond.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 bg-slate-100 dark:bg-slate-950 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 w-full lg:w-auto">
              <select
                value={targetSubjectId}
                onChange={(e) => setTargetSubjectId(e.target.value)}
                className="bg-transparent px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 outline-none border-r border-slate-300 dark:border-slate-800"
              >
                <option value="all">All Subjects</option>
                {allSubjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.subjectName}
                  </option>
                ))}
              </select>

              <select
                value={daysToGenerate}
                onChange={(e) => setDaysToGenerate(Number(e.target.value))}
                className="bg-transparent px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 outline-none"
              >
                <option value={3}>3 Days</option>
                <option value={7}>7 Days</option>
                <option value={14}>14 Days</option>
                <option value={30}>30 Days</option>
              </select>

              <button
                onClick={handleGenerateAISchedule}
                disabled={generating}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
              >
                <FiCpu className="w-4 h-4" />
                {generating ? 'Building AI Plan...' : 'Generate AI Schedule'}
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          {studyPlans.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <FiCalendar className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{overallStats.totalDays}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Study Days Planned</div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                <div className="p-3 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  <FiClock className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{overallStats.totalHours} hrs</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Study Time</div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <FiBookOpen className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{overallStats.totalSessions}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Topics Scheduled</div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <FiTrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{overallStats.overallProgress}%</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Overall Progress</div>
                </div>
              </div>
            </div>
          )}

          {/* Controls Bar: View Toggle & Subject Filter */}
          {studyPlans.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('roadmap')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                    viewMode === 'roadmap'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <FiLayers className="w-4 h-4" /> Day-by-Day Plan
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                    viewMode === 'list'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <FiList className="w-4 h-4" /> All Sessions List
                </button>
              </div>

              {uniqueSubjects.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Filter Subject:</span>
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold outline-none"
                  >
                    <option value="all">All Subjects</option>
                    {uniqueSubjects.map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Main Content Area */}
          {loading ? (
            <div className="py-20 text-center text-slate-500">Loading study sessions...</div>
          ) : studyPlans.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                <FiZap className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Study Plan Active</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                  Click "Generate AI Schedule" above to build your customized day-by-day study roadmap!
                </p>
              </div>
              <button
                onClick={handleGenerateAISchedule}
                disabled={generating}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all inline-flex items-center gap-2"
              >
                <FiCpu className="w-4 h-4" /> Generate Day-by-Day Plan
              </button>
            </div>
          ) : viewMode === 'roadmap' ? (
            /* ROADMAP VIEW: Day 1, Day 2, Day 3 ... */
            <div className="space-y-8">
              {groupedByDay.map((dayGroup) => (
                <div
                  key={dayGroup.dateStr}
                  className="rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
                >
                  {/* Day Header */}
                  <div className="p-6 bg-gradient-to-r from-slate-100 via-slate-50 to-white dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="px-4 py-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-extrabold shadow-md">
                        Day {dayGroup.dayNumber}
                      </span>
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{dayGroup.formattedDate}</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {dayGroup.sessions.length} Topics Scheduled • {dayGroup.totalHours} Hours Total
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {dayGroup.completedCount} / {dayGroup.sessions.length} Completed ({dayGroup.progressPct}%)
                        </div>
                        <div className="w-32 h-2 rounded-full bg-slate-200 dark:bg-slate-800 mt-1.5 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                            style={{ width: `${dayGroup.progressPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Day Sessions List */}
                  <div className="p-6 space-y-4">
                    {dayGroup.sessions.map((session) => (
                      <div
                        key={session._id}
                        className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                          session.status === 'completed'
                            ? 'bg-emerald-500/5 dark:bg-emerald-950/10 border-emerald-500/30'
                            : 'bg-slate-50/70 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800/80 hover:border-indigo-500/40'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <button
                            onClick={() => handleToggleStatus(session._id, session.status)}
                            className={`mt-1 p-2 rounded-xl border transition-all ${
                              session.status === 'completed'
                                ? 'bg-emerald-500 text-white border-emerald-400 shadow-sm'
                                : 'border-slate-300 dark:border-slate-700 text-slate-400 hover:border-indigo-500 hover:text-indigo-500'
                            }`}
                            title={session.status === 'completed' ? 'Mark as Pending' : 'Mark as Completed'}
                          >
                            <FiCheckCircle className="w-5 h-5" />
                          </button>

                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-xs font-bold px-3 py-0.5 rounded-full border ${getPriorityBadgeClass(
                                  session.subjectId?.priorityLevel
                                )}`}
                              >
                                {session.subjectId?.subjectName || 'Subject'}
                              </span>
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/80 px-2.5 py-0.5 rounded-full">
                                <FiClock className="w-3.5 h-3.5 text-indigo-500" />
                                {session.startTime} - {session.endTime} ({session.durationMinutes || 60}m / {((session.durationMinutes || 60) / 60).toFixed(1)}h)
                              </span>
                            </div>

                            <h3
                              className={`text-base font-bold ${
                                session.status === 'completed'
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {session.topic}
                            </h3>

                            {session.notes && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                {session.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 self-end md:self-center">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              session.status === 'completed'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {session.status}
                          </span>
                          <button
                            onClick={() => handleDelete(session._id)}
                            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-colors"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* FLAT LIST VIEW */
            <div className="space-y-4">
              {filteredPlans.map((session) => (
                <div
                  key={session._id}
                  className={`p-6 rounded-3xl bg-white dark:bg-slate-900/80 border shadow-sm transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                    session.status === 'completed'
                      ? 'border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/10'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => handleToggleStatus(session._id, session.status)}
                      className={`mt-1 p-2 rounded-xl border transition-all ${
                        session.status === 'completed'
                          ? 'bg-emerald-500 text-white border-emerald-400'
                          : 'border-slate-300 dark:border-slate-700 text-slate-400 hover:border-indigo-500'
                      }`}
                    >
                      <FiCheckCircle className="w-5 h-5" />
                    </button>

                    <div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                          {session.subjectId?.subjectName || 'Subject'}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <FiClock className="w-3.5 h-3.5" /> {session.startTime} - {session.endTime} ({session.durationMinutes}m)
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <FiCalendar className="w-3.5 h-3.5" /> {new Date(session.scheduledDate).toLocaleDateString()}
                        </span>
                      </div>

                      <h3 className={`text-lg font-bold mt-2 ${session.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                        {session.topic}
                      </h3>
                      {session.notes && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{session.notes}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        session.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {session.status}
                    </span>
                    <button
                      onClick={() => handleDelete(session._id)}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-colors"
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
    </div>
  );
};

export default StudyPlan;
