import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { FiAlertTriangle, FiHome } from 'react-icons/fi';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors">
      <Navbar />

      <div className="flex-1 flex items-center justify-center p-6 text-center">
        <div className="max-w-md p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
          <FiAlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">404 - Page Not Found</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
            The study page or resource you are looking for does not exist or has been moved.
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all"
          >
            <FiHome className="w-4 h-4" /> Return to LearnVista Home
          </Link>
        </div>
      </div>

      <footer className="py-6 text-center text-xs text-slate-500">
        © 2026 LearnVista.
      </footer>
    </div>
  );
};

export default NotFound;
