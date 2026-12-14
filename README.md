# StudyEye

**Plan • Study • Achieve**

StudyEye is a cross-platform student study task and deadline management mobile application built with **React Native (Expo)**, **Expo Router**, **React Context**, and **Firebase (Authentication & Cloud Firestore)**.

## Main Features

- **Register**: Create a new student account with full name, email, and password.
- **Login & Password Reset**: Sign in to a personal account or send a password reset email.
- **Dashboard**: View study summary cards (Total Tasks, Completed, Pending) and upcoming deadline previews.
- **Add Task**: Create a new study task with title, subject, description, and due date.
- **View Tasks**: Browse, search, and filter all study tasks (All / Pending / Completed).
- **Edit Task**: Update existing task details and completion status.
- **Delete Task**: Remove tasks with confirmation dialog.
- **Complete Task**: Toggle task completion directly from the task list or deadlines view.
- **Upcoming Deadlines**: Color-coded list of pending tasks sorted by nearest due date.
- **1-Day Deadline Notifications**: Automatically schedules a local device notification (`expo-notifications`) 1 day before each task's due date (and cancels it when completed or deleted).
- **1-Day Email Reminder Service (`email-reminder/`)**: Optional Node.js + `node-cron` + `nodemailer` script that emails students 1 day before pending deadlines.
- **Profile**: View student details, task statistics, update display name, and logout.

## Project Structure

```text
src/
├── app/
│   ├── _layout.tsx               # Root layout with Loader, Auth, and Task providers
│   ├── index.tsx                 # Entry splash & auth redirect
│   ├── (auth)/
│   │   ├── _layout.tsx           # Auth stack navigator
│   │   ├── login.tsx             # Student login screen
│   │   └── register.tsx          # Student registration screen
│   └── (dashboard)/
│       ├── _layout.tsx           # Bottom tab navigator (Home, Tasks, Deadlines, Profile)
│       ├── home.tsx              # Study dashboard summary
│       ├── deadlines.tsx         # Upcoming deadlines screen
│       ├── profile.tsx           # Student profile and logout
│       └── task/
│           ├── _layout.tsx       # Task stack navigator
│           ├── index.tsx         # My Tasks list screen
│           └── form.tsx          # Add / Edit task form
├── components/
│   └── StudyLogo.tsx             # Reusable app logo component
├── constants/
│   └── theme.ts                  # App color palette
├── context/
│   ├── AuthContext.tsx           # Global Firebase Auth state
│   ├── LoaderContext.tsx         # Global loading overlay state
│   └── TaskContext.tsx           # Global study task CRUD state
├── hooks/
│   ├── useAuth.ts
│   ├── useLoader.ts
│   └── useTasks.ts
├── service/
│   ├── firebase.ts               # Firebase initialization (Auth + Firestore)
│   ├── auth.service.ts           # Register, login, logout, password reset, profile update
│   └── task.service.ts           # Firestore CRUD operations for tasks
└── utils/
    └── date.ts                   # Date formatting and validation helpers
```

## Setup & Run Instructions

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the Expo development server:

   ```bash
   npx expo start
   ```

3. Run typecheck and linter:

   ```bash
   npx tsc --noEmit
   npx expo lint
   ```

4. Build Android APK using EAS:

   ```bash
   npx eas-cli@latest build -p android --profile preview
   ```
