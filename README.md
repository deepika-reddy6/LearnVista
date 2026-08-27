# LearnVista – AI Powered Learning & Study Management Platform

> *"Learn Smarter. Plan Better. Achieve More."*

LearnVista is a full-stack MERN application (MongoDB, Express.js, React.js, Node.js) combined with AI-powered study assistance. It helps students plan, organize, practice, track, and optimize their academic study progress.

---

## 🌟 Problem Statement & Solution

### The Problem
Students often struggle with managing multiple course subjects, keeping track of impending exam deadlines, organizing lecture notes, practicing active recall, and maintaining consistent study habits.

### The Solution
LearnVista provides a unified, intelligent study ecosystem:
1. **Plan**: Generates realistic, balanced AI study schedules based on exam dates, subject priorities, and daily available study time.
2. **Learn**: Summarizes lecture notes into bullet points, key vocabulary terms, and revision guides using AI.
3. **Practice**: Generates customized AI multiple-choice quizzes with step-by-step explanations and instant evaluation.
4. **Track**: Monitors real-time study completion percentages, study streaks, task due dates, and exam countdowns.
5. **Improve**: Provides comprehensive student and administrator analytics powered by MongoDB aggregation.

---

## ✨ Features

### Student Features
- **Authentication**: JWT-based user registration, login, and protected profile access.
- **Subject & Exam Management**: Track course subjects, set priorities (`low`, `medium`, `high`), daily study hours, and monitor live exam countdowns.
- **AI Study Schedule Generator**: Generates daily and weekly study sessions automatically saved into MongoDB.
- **Interactive Calendar**: Unified calendar view for study sessions, task deadlines, and exams.
- **Task Management**: Create, search, filter, and track academic assignments with dynamic overdue detection.
- **AI Quiz Generator**: Practice active recall with AI quizzes, hidden correct answers prior to submission, and detailed score breakdowns.
- **AI Note Summarizer**: Transform raw lecture notes into concise summaries, key terms, and revision points.
- **Progress Tracking & Study Streak Engine**: Measures active daily study streaks and completion percentages.
- **Automated In-App Reminders**: `node-cron` background job periodically creates reminders for upcoming sessions, tasks, and exams.
- **Light/Dark Mode**: Tailored dark-themed interface built with Tailwind CSS.

### Administrator Features
- **Admin Dashboard**: Overview of global platform activity, user counts, study sessions, and AI generation usage.
- **User Management**: View all users, promote/demote roles (`user` ↔ `admin`), or manage accounts.
- **Platform Analytics**: Aggregated metrics on most studied subjects and global quiz averages using MongoDB pipelines.

---

## 🛠️ Technology Stack

### Frontend
- **React 18** + **Vite 5**
- **Tailwind CSS 3** (Dark theme & Glassmorphism design system)
- **React Router DOM 6** (Protected & Admin route guards)
- **Axios** (Centralized API client with JWT interceptor)
- **Recharts** (Interactive progress & analytics bar charts)
- **React Icons** (`react-icons/fi`)
- **Context API** (`AuthContext`, `ThemeContext`)

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose 8**
- **JWT (`jsonwebtoken`)** & **`bcryptjs`** (Password hashing)
- **`node-cron`** (Background reminder cron jobs)
- **`dotenv`** & **`cors`**

### AI Integration
- **Google Gemini API (`@google/generative-ai`)**
- **Mock AI Service (`MOCK_AI=true`)** for seamless offline development.

---

## 📁 System Architecture & Directory Structure

```
learnvista/
├── client/
│   ├── src/
│   │   ├── components/ (layout, common)
│   │   ├── pages/ (Home, Login, Register, Dashboard, Subjects, StudyPlan, Tasks, Quiz, Notes, Reminders, Calendar, Profile, Settings, AdminDashboard, AdminUsers, AdminAnalytics, NotFound)
│   │   ├── context/ (AuthContext, ThemeContext)
│   │   ├── services/ (api, authService, subjectService, studyPlanService, taskService, quizService, noteService, reminderService, adminService)
│   │   ├── routes/ (ProtectedRoute, AdminRoute)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── .env
│
├── server/
│   ├── config/ (db.js)
│   ├── controllers/ (authController, subjectController, studyPlanController, taskController, quizController, noteController, reminderController, calendarController, adminController, aiController)
│   ├── middleware/ (authMiddleware, roleMiddleware, errorMiddleware, validationMiddleware)
│   ├── models/ (User, Subject, StudyPlan, Task, Quiz, Note, Reminder)
│   ├── routes/ (authRoutes, subjectRoutes, studyPlanRoutes, taskRoutes, quizRoutes, noteRoutes, reminderRoutes, calendarRoutes, adminRoutes, aiRoutes)
│   ├── services/ (aiService, progressService, analyticsService)
│   ├── jobs/ (reminderJob.js)
│   ├── utils/ (generateToken.js)
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── README.md
```

---

## ⚡ Environment Variables

### Backend (`server/.env`)
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/learnvista
JWT_SECRET=learnvista_development_secret_key_2026
AI_PROVIDER=gemini
GEMINI_API_KEY=
OPENAI_API_KEY=
MOCK_AI=true
```

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js (v18+)
- MongoDB (Running on `localhost:27017`)

### 1. Start Backend Server
```bash
cd server
npm install
npm run dev
```
*Expected Output:*
```
[LearnVista Backend] Server is running on port 5000
[LearnVista DB] MongoDB Connected: localhost
[LearnVista Jobs] In-app Reminder Cron Job Initialized (Every 5 mins)
```

### 2. Start Frontend Dev Server
```bash
cd client
npm install
npm run dev
```
*Access Web App:* [http://localhost:5173](http://localhost:5173)

---

## 🧪 API Endpoints Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System & DB health check |
| `POST` | `/api/auth/register` | Public | Register new user |
| `POST` | `/api/auth/login` | Public | Login & receive JWT |
| `GET` | `/api/auth/profile` | Private | Get user profile |
| `GET` / `POST` | `/api/subjects` | Private | Manage course subjects |
| `GET` / `POST` | `/api/studyplan` | Private | Manage study sessions |
| `POST` | `/api/ai/generate-schedule` | Private | Generate AI study plan |
| `POST` | `/api/ai/quiz` | Private | Generate AI quiz |
| `POST` | `/api/ai/summarize-notes` | Private | Summarize study notes |
| `GET` / `POST` | `/api/tasks` | Private | Task management |
| `GET` | `/api/progress` | Private | Real-time analytics & streak |
| `GET` | `/api/calendar` | Private | Consolidated calendar events |
| `GET` / `POST` | `/api/reminders` | Private | In-app study reminders |
| `GET` | `/api/admin/analytics` | Admin | Global platform analytics |
| `GET` / `PUT` | `/api/admin/users` | Admin | User management & role promotion |

---

## 🔒 Security Best Practices
- Passwords hashed using `bcryptjs` before MongoDB persistence.
- JWT Bearer Token validation on all private routes.
- Enforced Backend User Ownership (`userId: req.user._id`).
- Role-based authorization (`adminOnly` middleware).
- Sanitized quiz responses to prevent revealing correct answers pre-submission.

---

© 2026 LearnVista. All rights reserved.
