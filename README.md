# Dent-ED AI (To-Do-List-ATF)

A full-stack, responsive, multi-user to-do list web application built with **React**, **TanStack Start / Router**, **Supabase** (PostgreSQL + Auth + Row Level Security), and **Tailwind CSS v4**, deployed live on **Vercel**.

* **🌐 Live Demo:** [https://to-do-list-atf.vercel.app](https://to-do-list-atf.vercel.app)
* **📦 Repository:** [https://github.com/Lzwane/To-Do-List-ATF](https://github.com/Lzwane/To-Do-List-ATF)

---

## 🚀 Features

### 🔐 Authentication & Security
* **Email & Password Sign Up / Log In / Log Out** with clear, friendly validation errors (wrong credentials, duplicate accounts, weak passwords, and empty fields).
* **Continue with Google (OAuth)** for one-click sign-in via Supabase Auth.
* **Persistent Sessions** across browser refreshes and tabs until logout or expiry.
* **Protected Routes** — signed-out visitors cannot access any list data and are redirected to `/login`.
* **Server-Side Data Isolation (RLS)** — PostgreSQL **Row Level Security** guarantees users can never read or modify another user's data, even via crafted URLs or direct API requests.

### 📋 Lists Management
* **Create** new named lists.
* **Rename** any list in a clean dialog.
* **Delete** lists with a **confirmation dialog** showing how many items will be removed.
* **Live Open Item Counter** displayed on every list summary and in the visual progress **Arch**.

### ✔️ Items Management
* **Add, Edit & Delete Items** with inline editing and **Undo toast** recovery on delete.
* **Toggle Done / Not Done** with instant optimistic UI updates and automatic server rollback on error.
* **Visual Distinction** for completed items (strikethrough + muted styling).
* **Server-Side Storage** — every change persists in PostgreSQL, synced across devices and browsers.

### ✨ Stretch Goals Implemented
* **📅 Due Dates & Overdue Highlighting** — assign optional due dates to items, with overdue tasks clearly highlighted.
* **🖱️ Drag-and-Drop Reordering** — reorder items smoothly with native HTML5 drag-and-drop, persisted to the database via the `position` column.
* **🤝 Share Lists with Other Users** — invite collaborators by email with **Can edit** or **Can view only** permissions using `list_shares` and RLS policies.
* **🌗 Dark Mode Toggle** — responsive **Light / Dark** toggle right next to **Log out** in the top bar (icon-only on mobile, icon + label on desktop), saved in `localStorage`.
* **🔑 Google OAuth Sign-In** — "Continue with Google" alongside standard email/password authentication.
* **⚙️ Automated CI** — GitHub Actions workflow runs `bun run lint` on every push.
* **♿ Accessibility & Responsive Design** — keyboard-friendly forms, `aria-label` / `aria-invalid` / `role="alert"` support, and mobile-first layouts.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend & Routing** | React, TypeScript, TanStack Start, TanStack Router, TanStack Query |
| **Styling & UI** | Tailwind CSS v4, Lucide Icons, Sonner (toasts), Radix/shadcn UI primitives |
| **Validation** | Zod |
| **Backend & Database** | Supabase (PostgreSQL, Auth, Row Level Security) |
| **Hosting & CI** | Vercel (HTTPS), GitHub Actions, Bun |

---

## 💻 Run Locally

### 1. Prerequisites
* **Bun** `>= 1.0` (or Node.js `>= 20`)
* A **Supabase** project

### 2. Clone & Install
```bash
git clone [https://github.com/Lzwane/To-Do-List-ATF.git](https://github.com/Lzwane/To-Do-List-ATF.git)
cd To-Do-List-ATF
bun install
