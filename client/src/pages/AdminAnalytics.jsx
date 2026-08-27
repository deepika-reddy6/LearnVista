import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import * as adminService from '../services/adminService';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await adminService.getAdminAnalytics();
        if (res.success) setAnalytics(res.data);
      } catch (err) {
        console.error('Failed to fetch admin analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const chartColors = ['#a855f7', '#6366f1', '#ec4899', '#10b981', '#f59e0b'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Platform Usage & AI Analytics</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Aggregated platform analytics calculated using MongoDB Aggregation Pipelines.</p>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-500">Loading platform analytics...</div>
          ) : (
            <div className="space-y-8">
              {/* Most Studied Subjects Chart */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Most Studied Subjects (Global Platform Session Count)</h2>

                {analytics?.mostStudiedSubjects?.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-10">No study session data available yet.</p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.mostStudiedSubjects || []}>
                        <XAxis dataKey="subjectName" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#ffffff' }}
                          itemStyle={{ color: '#a855f7' }}
                        />
                        <Bar dataKey="sessionCount" radius={[8, 8, 0, 0]}>
                          {analytics?.mostStudiedSubjects?.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Usage Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">AI Schedule Usage</p>
                  <h3 className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">
                    {analytics?.kpi?.aiGeneratedSessions || 0}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Sessions generated</p>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Notes Created</p>
                  <h3 className="text-3xl font-extrabold text-pink-600 dark:text-pink-400 mt-2">
                    {analytics?.kpi?.totalNotes || 0}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Note documents</p>
                </div>

                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Global Avg Quiz Score</p>
                  <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">
                    {analytics?.kpi?.averageQuizScore || 0}%
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Platform average</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminAnalytics;
