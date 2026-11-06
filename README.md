# Boardify — Interactive Dynamic Task Dashboard

A full-stack Kanban task management platform built with React (Vite) and Django REST Framework. Boardify allows users to manage projects, organize tasks, and track progress through an interactive dashboard.

## Features

- User registration and JWT authentication
- Create, read, update, and delete boards
- Create, read, update, and delete lists
- Create, read, update, and delete tasks
- Interactive drag-and-drop task management
- Persistent database storage
- User-specific data access and authorization
- Django administration panel

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| UI | CSS |
| Drag and Drop | dnd-kit |
| API Communication | Async/Await, Fetch API |
| Backend | Python, Django, Django REST Framework |
| Authentication | JWT, SimpleJWT |
| Database | SQLite |

## Project Structure

```text
Django-Trello-project/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── my_trello/
│   ├── board/
│   ├── list/
│   ├── task/
│   ├── my_trello/
│   └── manage.py
│
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Tawhid-01/Django-Trello-project.git
cd Django-Trello-project
```

### 2. Backend setup

```bash
python -m venv .venv
```

Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Navigate to the Django project:

```bash
cd my_trello
python manage.py migrate
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` and configure the API URL if necessary.

Start the development server:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173/`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register/` | Register user |
| POST | `/api/auth/login/` | User login |
| POST | `/api/auth/refresh/` | Refresh JWT token |
| GET, POST | `/api/boards/` | Retrieve and create boards |
| GET, PUT, PATCH, DELETE | `/api/boards/{id}/` | Manage individual boards |
| GET, POST | `/api/lists/` | Retrieve and create lists |
| GET, PUT, PATCH, DELETE | `/api/lists/{id}/` | Manage individual lists |
| GET, POST | `/api/tasks/` | Retrieve and create tasks |
| GET, PUT, PATCH, DELETE | `/api/tasks/{id}/` | Manage individual tasks |

All board, list, and task endpoints require authentication.

## CRUD Operations

- **Create:** Users can create boards, lists, and tasks.
- **Read:** Dashboard data is retrieved from the backend API.
- **Update:** Users can edit task details and move tasks between lists.
- **Delete:** Users can delete boards, lists, and tasks.

The backend uses authenticated user ownership checks to protect private project data.

## Security

- JWT-based authentication.
- Django password hashing.
- Authenticated API access.
- User-specific data filtering.
- Parent-object ownership validation.

## Database

SQLite is used for local development. Django migrations manage database schema changes.

## Future Improvements

- Automated backend and frontend tests.
- Improved API documentation with Swagger.
- Real-time collaboration.
- Task priority and deadline notifications.
- Production deployment.

## Author

**MD Tawhid**

GitHub: https://github.com/Tawhid-01

---

*Built as a full-stack development project to demonstrate frontend-backend integration, REST API development, authentication, and database CRUD operations.*