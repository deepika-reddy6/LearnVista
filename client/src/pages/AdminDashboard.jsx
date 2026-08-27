import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import * as adminService from '../services/adminService';
import { FiShield, FiUsers, FiBook, FiCalendar, FiCpu } from 'react-icons/fi';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const res = await adminService.getAdminAnalytics();
        if (res.success) setAnalytics(res.data);
      } catch (err) {
        console.error('Failed to fetch admin analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          <div className="p-8 rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white border border-purple-500/30 shadow-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold mb-3 border border-purple-500/30">
              <FiShield className="w-3.5 h-3.5" /> Administrator Control Panel
            </div>
            <h1 className="text-3xl font-extrabold text-white">Platform Activity Overview</h1>
            <p className="text-slate-200 text-sm mt-1">Monitor platform usage, registered users, AI activity, and active learning trends.</p>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-500">Loading admin KPIs...</div>
          ) : (
            <div className="space-y-8">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl font-bold">
                    <FiUsers />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Users</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{analytics?.kpi?.totalUsers || 0}</h3>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center text-xl font-bold">
                    <FiBook />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Subjects</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{analytics?.kpi?.totalSubjects || 0}</h3>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl font-bold">
                    <FiCalendar />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Study Sessions</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{analytics?.kpi?.totalStudySessions || 0}</h3>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center text-xl font-bold">
                    <FiCpu />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">AI Sessions</p>
                    <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{analytics?.kpi?.aiGeneratedSessions || 0}</h3>
                  </div>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link
                  to="/admin/users"
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500/50 transition-all flex items-center justify-between"
                >
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">User Management</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">View users, promote admin roles, or delete accounts.</p>
                  </div>
                  <span className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">Manage Users</span>
                </Link>

                <Link
                  to="/admin/analytics"
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-purple-500/50 transition-all flex items-center justify-between"
                >
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Platform Usage Analytics</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Deep analytics on most studied subjects and quiz scores.</p>
                  </div>
                  <span className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs">View Analytics</span>
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
