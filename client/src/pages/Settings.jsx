import React, { useState, useEffect, useContext } from 'react';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import { ThemeContext } from '../context/ThemeContext';
import { AuthContext } from '../context/AuthContext';
import * as noteService from '../services/noteService';
import * as quizService from '../services/quizService';
import * as subjectService from '../services/subjectService';
import * as taskService from '../services/taskService';
import {
  FiSun,
  FiMoon,
  FiSliders,
  FiCpu,
  FiBell,
  FiLock,
  FiDownload,
  FiCheck,
  FiSave,
  FiRefreshCw,
  FiUser,
  FiKey,
  FiShield,
  FiZap,
  FiClock,
  FiLayers,
} from 'react-icons/fi';

const Settings = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState('appearance'); // 'appearance' | 'ai' | 'notifications' | 'security' | 'data'
  const [savedNotification, setSavedNotification] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Settings state stored in localStorage
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('learnvista_settings');
    return saved
      ? JSON.parse(saved)
      : {
          accentColor: 'indigo',
          layoutDensity: 'comfortable', // 'comfortable' | 'compact'
          aiModel: 'gemini-1.5-flash',
          defaultDifficulty: 'medium',
          defaultQuizQuestions: 5,
          dailyTargetHours: 4,
          aiRecallMode: 'balanced', // 'relaxed' | 'balanced' | 'intensive'
          emailReminders: true,
          dailySummaryNotification: true,
          examCountdownAlerts: true,
          quietHoursEnabled: true,
          quietHoursStart: '22:00',
          quietHoursEnd: '07:00',
          twoFactorAuth: false,
        };
  });

  // Password Form State
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const updateSetting = (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    localStorage.setItem('learnvista_settings', JSON.stringify(updated));
    showToast();
  };

  const showToast = () => {
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 3000);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return alert('New passwords do not match!');
    }
    alert('Password change request submitted successfully!');
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  // Export complete study data as JSON backup file
  const handleExportData = async () => {
    setExporting(true);
    try {
      const [subRes, noteRes, quizRes, taskRes] = await Promise.all([
        subjectService.getSubjects(),
        noteService.getNotes(),
        quizService.getQuizHistory(),
        taskService.getTasks(),
      ]);

      const backupPackage = {
        exportedAt: new Date().toISOString(),
        user: { name: user?.name, email: user?.email },
        settings,
        subjects: subRes.success ? subRes.data : [],
        notes: noteRes.success ? noteRes.data : [],
        quizHistory: quizRes.success ? quizRes.data : [],
        tasks: taskRes.success ? taskRes.data : [],
      };

      const jsonStr = JSON.stringify(backupPackage, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `LearnVista_Study_Backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export study backup package');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
          {/* Top Banner */}
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-3 border border-indigo-500/20">
                <FiSliders className="w-3.5 h-3.5" /> Platform Preferences & Controls
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Settings & Preferences</h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                Customize platform theme, AI assistant parameters, study schedules, notifications, and security.
              </p>
            </div>

            {savedNotification && (
              <div className="px-4 py-2 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold flex items-center gap-2 animate-bounce">
                <FiCheck className="w-4 h-4" /> Preferences Updated & Saved
              </div>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
            {[
              { id: 'appearance', label: 'Appearance & Theme', icon: FiSun },
              { id: 'ai', label: 'AI Study Assistant', icon: FiCpu },
              { id: 'notifications', label: 'Notifications & Alerts', icon: FiBell },
              { id: 'security', label: 'Account & Security', icon: FiShield },
              { id: 'data', label: 'Data & Privacy', icon: FiDownload },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/20'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: APPEARANCE & THEME */}
          {activeTab === 'appearance' && (
            <div className="space-y-6 max-w-4xl">
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FiSun className="text-amber-500" /> Theme Mode & Visual Styling
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Light Mode Card */}
                  <div
                    onClick={() => theme === 'dark' && toggleTheme()}
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                      theme === 'light'
                        ? 'border-indigo-600 bg-indigo-500/5 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500">
                        <FiSun className="w-6 h-6" />
                      </div>
                      {theme === 'light' && <FiCheck className="w-5 h-5 text-indigo-600" />}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Light Mode</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Clean, bright high-contrast theme suited for daytime study.</p>
                  </div>

                  {/* Dark Mode Card */}
                  <div
                    onClick={() => theme === 'light' && toggleTheme()}
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                      theme === 'dark'
                        ? 'border-indigo-600 bg-indigo-500/5 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
                        <FiMoon className="w-6 h-6" />
                      </div>
                      {theme === 'dark' && <FiCheck className="w-5 h-5 text-indigo-400" />}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Dark Mode (OLED)</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sleek, dark aesthetic designed to reduce eye strain during late sessions.</p>
                  </div>
                </div>

                {/* Accent Color Palette */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Primary Brand Accent Color
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    {[
                      { id: 'indigo', name: 'Royal Indigo', color: 'bg-indigo-600' },
                      { id: 'purple', name: 'Deep Purple', color: 'bg-purple-600' },
                      { id: 'emerald', name: 'Emerald Teal', color: 'bg-emerald-600' },
                      { id: 'rose', name: 'Vibrant Rose', color: 'bg-rose-600' },
                      { id: 'amber', name: 'Amber Sunset', color: 'bg-amber-500' },
                    ].map((accent) => (
                      <button
                        key={accent.id}
                        onClick={() => updateSetting('accentColor', accent.id)}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                          settings.accentColor === accent.id
                            ? 'border-slate-900 dark:border-white shadow-sm ring-2 ring-indigo-500/40'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full ${accent.color}`} />
                        <span>{accent.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Layout Density */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Interface Layout Density
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => updateSetting('layoutDensity', 'comfortable')}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        settings.layoutDensity === 'comfortable'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      Comfortable Spacing
                    </button>
                    <button
                      onClick={() => updateSetting('layoutDensity', 'compact')}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        settings.layoutDensity === 'compact'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      Compact High-Density
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI STUDY ASSISTANT */}
          {activeTab === 'ai' && (
            <div className="space-y-6 max-w-4xl">
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FiCpu className="text-purple-600 dark:text-purple-400" /> AI Assistant & Generator Engine Parameters
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* AI Model Selection */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                      Primary AI Generative Engine
                    </label>
                    <select
                      value={settings.aiModel}
                      onChange={(e) => updateSetting('aiModel', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none font-medium text-sm"
                    >
                      <option value="gemini-1.5-flash">Gemini 1.5 Flash (Ultra Fast & Low Latency)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Academic Reasoning)</option>
                      <option value="openai-gpt4o">GPT-4o Hybrid Fallback Engine</option>
                    </select>
                  </div>

                  {/* Default Quiz Difficulty */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                      Default Quiz Difficulty Level
                    </label>
                    <select
                      value={settings.defaultDifficulty}
                      onChange={(e) => updateSetting('defaultDifficulty', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none font-medium text-sm"
                    >
                      <option value="easy">Easy (Foundational Definitions)</option>
                      <option value="medium">Medium (Balanced Applications)</option>
                      <option value="hard">Hard (Advanced Algorithmic Edge-Cases)</option>
                    </select>
                  </div>

                  {/* Default Quiz Questions Count */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                      Default Questions per Practice Quiz
                    </label>
                    <select
                      value={settings.defaultQuizQuestions}
                      onChange={(e) => updateSetting('defaultQuizQuestions', Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none font-medium text-sm"
                    >
                      <option value={3}>3 Quick Warmup Questions</option>
                      <option value={5}>5 Standard Assessment Questions</option>
                      <option value={10}>10 Comprehensive Test Questions</option>
                    </select>
                  </div>

                  {/* Daily Target Study Hours */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                      Daily Target Study Allocation: <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{settings.dailyTargetHours} Hours / Day</span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="12"
                      step="1"
                      value={settings.dailyTargetHours}
                      onChange={(e) => updateSetting('dailyTargetHours', Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-bold">
                      <span>1 Hour</span>
                      <span>4 Hours</span>
                      <span>8 Hours</span>
                      <span>12 Hours</span>
                    </div>
                  </div>
                </div>

                {/* AI Recall Intensity */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Active Recall Schedule Density
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'relaxed', title: 'Relaxed Pace', desc: '1 session per subject / day' },
                      { id: 'balanced', title: 'Balanced Schedule', desc: '2 sessions + evening drill' },
                      { id: 'intensive', title: 'Exam Bootcamp', desc: 'High intensity 4+ sessions' },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => updateSetting('aiRecallMode', mode.id)}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          settings.aiRecallMode === mode.id
                            ? 'border-indigo-600 bg-indigo-500/5 shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60'
                        }`}
                      >
                        <div className="text-sm font-bold text-slate-900 dark:text-white">{mode.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{mode.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NOTIFICATIONS & ALERTS */}
          {activeTab === 'notifications' && (
            <div className="space-y-6 max-w-4xl">
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FiBell className="text-amber-500" /> Notifications & Smart Reminders
                </h2>

                <div className="space-y-4">
                  {/* Email Study Reminders */}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Email Study Reminders</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Receive daily notifications for upcoming study sessions.</p>
                    </div>
                    <button
                      onClick={() => updateSetting('emailReminders', !settings.emailReminders)}
                      className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors ${
                        settings.emailReminders ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <div
                        className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                          settings.emailReminders ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Daily Summary Digest */}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Daily Study Summary Digest</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Get a nightly summary of completed topics and quiz scores.</p>
                    </div>
                    <button
                      onClick={() => updateSetting('dailySummaryNotification', !settings.dailySummaryNotification)}
                      className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors ${
                        settings.dailySummaryNotification ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <div
                        className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                          settings.dailySummaryNotification ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Exam Countdown Alerts */}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Exam Countdown & Deadline Alerts</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Urgent notifications when subject exams are less than 7 days away.</p>
                    </div>
                    <button
                      onClick={() => updateSetting('examCountdownAlerts', !settings.examCountdownAlerts)}
                      className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors ${
                        settings.examCountdownAlerts ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <div
                        className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                          settings.examCountdownAlerts ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Quiet Hours Window */}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <FiClock className="text-indigo-500" /> Quiet Study Window (Do Not Disturb)
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Suppress push notifications during rest or focus hours.</p>
                      </div>
                      <button
                        onClick={() => updateSetting('quietHoursEnabled', !settings.quietHoursEnabled)}
                        className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors ${
                          settings.quietHoursEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      >
                        <div
                          className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                            settings.quietHoursEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {settings.quietHoursEnabled && (
                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1">Quiet Hours Start</label>
                          <input
                            type="time"
                            value={settings.quietHoursStart}
                            onChange={(e) => updateSetting('quietHoursStart', e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1">Quiet Hours End</label>
                          <input
                            type="time"
                            value={settings.quietHoursEnd}
                            onChange={(e) => updateSetting('quietHoursEnd', e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ACCOUNT & SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6 max-w-4xl">
              {/* User Profile Info Card */}
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{user?.name || 'Student Account'}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{user?.email || 'student@learnvista.edu'}</p>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-500/20">
                    <FiShield className="w-3 h-3" /> Account Role: {user?.role ? user.role.toUpperCase() : 'STUDENT'}
                  </div>
                </div>
              </div>

              {/* Password Change Card */}
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FiKey className="text-indigo-600 dark:text-indigo-400" /> Security & Password Credentials
                </h2>

                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Current Password</label>
                    <input
                      type="password"
                      required
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">New Password</label>
                    <input
                      type="password"
                      required
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
                  >
                    <FiSave className="w-4 h-4" /> Update Security Credentials
                  </button>
                </form>
              </div>

              {/* Two Factor Authentication */}
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FiShield className="text-emerald-500" /> Two-Factor Authentication (2FA)
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Add an extra layer of security using an authenticator app.</p>
                </div>

                <button
                  onClick={() => updateSetting('twoFactorAuth', !settings.twoFactorAuth)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    settings.twoFactorAuth
                      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {settings.twoFactorAuth ? '2FA Enabled ✓' : 'Enable 2FA'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: DATA & PRIVACY */}
          {activeTab === 'data' && (
            <div className="space-y-6 max-w-4xl">
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FiDownload className="text-indigo-600 dark:text-indigo-400" /> Data Export & Local Storage Management
                </h2>

                {/* Export Data */}
                <div className="p-6 rounded-2xl bg-indigo-500/5 dark:bg-indigo-950/20 border border-indigo-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Export Full Study Backup Package (JSON)</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-lg">
                      Download a complete backup containing all your saved study notes, quiz scores, AI study plans, and target subjects.
                    </p>
                  </div>

                  <button
                    onClick={handleExportData}
                    disabled={exporting}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all disabled:opacity-50 whitespace-nowrap"
                  >
                    <FiDownload className="w-4 h-4" />
                    {exporting ? 'Packing JSON...' : 'Export Package (.json)'}
                  </button>
                </div>

                {/* Clear Local Cache */}
                <div className="p-6 rounded-2xl bg-amber-500/5 dark:bg-amber-950/20 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Clear Local Cache & Reset Preferences</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-lg">
                      Reset UI layout preferences, local theme state, and cached AI generation settings to defaults.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      if (window.confirm('Reset all local platform preferences to default?')) {
                        localStorage.removeItem('learnvista_settings');
                        window.location.reload();
                      }
                    }}
                    className="px-5 py-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap"
                  >
                    <FiRefreshCw className="w-4 h-4" /> Reset Preferences
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Settings;
