# 📋 Django Trello Clone (Kanban Board)

A feature-rich, collaborative project management web application inspired by Trello, built with **Django**. This application allows users to organize tasks, manage projects through Kanban boards (To Do, In Progress, Done), and collaborate efficiently with a smooth user experience.

---

## 🌟 Features

- **Kanban Board Management:** Create, update, and organize tasks across different workflow stages (e.g., To Do, In Progress, Completed).
- **Drag-and-Drop / Interactive Interface:** Seamless task movement and status updates.
- **Board & Card Organization:** Group tasks into lists and boards for different projects or teams.
- **User Authentication & Authorization:** Secure registration, login, and role-based access so users can manage their own private or shared boards.
- **Task Details & Deadlines:** Add descriptions, priority levels, and due dates to cards.
- **Admin Dashboard:** Fully integrated Django admin panel for managing users, boards, and database records.

---

## 🛠️ Tech Stack

- **Backend:** Python, Django
- **Frontend:** HTML5, CSS3, JavaScript, Tailwind CSS / Bootstrap
- **Database:** SQLite (Development) / PostgreSQL (Production ready)
- **Deployment:** PythonAnywhere / Render / Vercel

---

## 📁 Project Structure

```text
Django-Trello-project/
│
├── core/                   # Main project configuration and settings
├── boards/                 # App for handling boards, lists, and Kanban columns
├── tasks/                  # App for managing cards, comments, and task states
├── users/                  # App for user authentication and profiles
├── templates/              # HTML frontend templates
├── static/                 # CSS, JavaScript, and image assets
├── db.sqlite3              # Local SQLite database
├── manage.py               # Django command-line utility
└── requirements.txt        # Project dependencies
