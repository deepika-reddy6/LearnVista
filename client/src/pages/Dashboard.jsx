import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import {
  FiZap,
  FiClock,
  FiCheckCircle,
  FiBookOpen,
  FiCalendar,
  FiHelpCircle,
  FiPlus,
} from 'react-icons/fi';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [metrics, setMetrics] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [todaySessions, setTodaySessions] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [progRes, subRes, taskRes, planRes] = await Promise.all([
          API.get('/progress'),
          API.get('/subjects'),
          API.get('/tasks?status=pending'),
          API.get(`/studyplan?date=${new Date().toISOString().split('T')[0]}`),
        ]);

        if (progRes.data.success) setMetrics(progRes.data.data);
        if (subRes.data.success) setSubjects(subRes.data.data);
        if (taskRes.data.success) setPendingTasks(taskRes.data.data);
        if (planRes.data.success) setTodaySessions(planRes.data.data);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const upcomingExam = subjects
    .filter((s) => !s.isExamPassed)
    .sort((a, b) => a.daysUntilExam - b.daysUntilExam)[0];

  const chartColors = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#3b82f6'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          {/* Welcome Banner */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 dark:from-indigo-900/60 dark:via-purple-900/40 dark:to-slate-900 text-white border border-indigo-500/20 shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <h1 className="text-2xl sm:text-4xl font-extrabold">
                Welcome back, {user?.name || 'Student'}! 👋
              </h1>
              <p className="text-indigo-100 dark:text-slate-300 mt-2 max-w-xl">
                Ready to achieve your study goals today? Here is a breakdown of your current academic progress and schedule.
              </p>

              {/* Quick Actions */}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/study-plan"
                  className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-slate-100 dark:bg-indigo-600 dark:hover:bg-indigo-500 dark:text-white font-semibold text-sm shadow-lg flex items-center gap-2 transition-all"
                >
                  <FiPlus className="w-4 h-4" /> AI Schedule Generator
                </Link>
                <Link
                  to="/quiz"
                  className="px-4 py-2.5 rounded-xl bg-purple-900/30 hover:bg-purple-900/40 dark:bg-purple-600/20 dark:hover:bg-purple-600/30 text-white dark:text-purple-300 border border-purple-400/30 font-semibold text-sm flex items-center gap-2 transition-all"
                >
                  <FiHelpCircle className="w-4 h-4" /> Generate Practice Quiz
                </Link>
                <Link
                  to="/notes"
                  className="px-4 py-2.5 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/50 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-200 font-semibold text-sm border border-indigo-400/30 dark:border-slate-700 flex items-center gap-2 transition-all"
                >
                  Summarize Notes
                </Link>
              </div>
            </div>
          </div>

          {/* Metric KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Streak Card */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 dark:text-amber-400 flex items-center justify-center text-xl font-bold">
                <FiZap />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Current Streak</p>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {metrics?.streaks?.currentStreak || 0} <span className="text-xs font-medium text-amber-500 dark:text-amber-400">Days</span>
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Best: {metrics?.streaks?.longestStreak || 0} days</p>
              </div>
            </div>

            {/* Study Hours Card */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl font-bold">
                <FiClock />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Study Hours</p>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {metrics?.studySessions?.totalStudyHours || 0} <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">Hrs</span>
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Completed sessions</p>
              </div>
            </div>

            {/* Completion Percentage */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl font-bold">
                <FiCheckCircle />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Session Completion</p>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {metrics?.studySessions?.completionPercentage || 0}%
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                  {metrics?.studySessions?.completed || 0} / {metrics?.studySessions?.total || 0} sessions
                </p>
              </div>
            </div>

            {/* Upcoming Exam */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center text-xl font-bold">
                <FiBookOpen />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Upcoming Exam</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1 truncate max-w-[140px]">
                  {upcomingExam ? upcomingExam.subjectName : 'No Exams'}
                </h3>
                <p className="text-[11px] text-pink-600 dark:text-pink-400 font-semibold mt-0.5">
                  {upcomingExam ? `In ${upcomingExam.daysUntilExam} Days` : 'All clear'}
                </p>
              </div>
            </div>
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Columns: Today's Schedule & Subject Chart */}
            <div className="lg:col-span-2 space-y-8">
              {/* Today's Study Plan */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FiCalendar className="text-indigo-600 dark:text-indigo-400" /> Today's Study Schedule
                  </h2>
                  <Link to="/study-plan" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    View Full Plan
                  </Link>
                </div>

                {todaySessions.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-dashed border-slate-300 dark:border-slate-800">
                    <p className="text-sm text-slate-500 dark:text-slate-400">No study sessions scheduled for today.</p>
                    <Link
                      to="/study-plan"
                      className="inline-block mt-3 px-4 py-2 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-600/20 transition-colors"
                    >
                      + Generate AI Schedule
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {todaySessions.map((session) => (
                      <div
                        key={session._id}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/40 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold">
                            {session.startTime}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{session.topic}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {session.subjectId?.subjectName} • {session.durationMinutes} mins
                            </p>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            session.status === 'completed'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                          }`}
                        >
                          {session.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Subject Progress Chart */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Subject-Wise Study Completion (%)</h2>

                {metrics?.subjectWiseProgress?.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-10">Add subjects to view progress breakdown.</p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={metrics?.subjectWiseProgress || []}>
                        <XAxis dataKey="subjectName" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#ffffff' }}
                          itemStyle={{ color: '#38bdf8' }}
                        />
                        <Bar dataKey="completionPercentage" radius={[8, 8, 0, 0]}>
                          {metrics?.subjectWiseProgress?.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Pending Tasks & Recent Quizzes */}
            <div className="space-y-8">
              {/* Pending Tasks */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pending Tasks</h2>
                  <Link to="/tasks" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                    Manage Tasks
                  </Link>
                </div>

                {pendingTasks.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No pending study tasks.</p>
                ) : (
                  <div className="space-y-3">
                    {pendingTasks.slice(0, 4).map((task) => (
                      <div
                        key={task._id}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{task.title}</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            task.priority === 'high'
                              ? 'bg-red-500/10 text-red-500 dark:text-red-400'
                              : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quiz History Summary */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recent Quiz Performance</h2>

                {metrics?.quizzes?.recentScores?.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No quizzes taken yet.</p>
                ) : (
                  <div className="space-y-3">
                    {metrics?.quizzes?.recentScores?.map((quiz) => (
                      <div
                        key={quiz.quizId}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[160px]">{quiz.title}</h4>
                          <p className="text-[11px] text-slate-500">
                            {quiz.score} / {quiz.totalQuestions} Questions
                          </p>
                        </div>
                        <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                          {quiz.percentage}%
                        </span>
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

export default Dashboard;
