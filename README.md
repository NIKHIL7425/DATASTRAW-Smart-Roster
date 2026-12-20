# DATASTRAW – Smart Roster Management System

An intelligent employee roster management system built to simplify workforce scheduling, employee allocation, availability tracking, and monthly roster management.

## Features

- Employee Management
- Brand Management
- Process Management
- Pod Management
- Brand Process Configuration
- Employee Assignment Management
- Employee Availability Management
- Leave Management
- Holiday Management
- Monthly Roster Management
- Roster Entry Management
- Monthly Calendar View

## Technology Stack

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Alembic

**Frontend**
- React
- Vite
- React Router
- Lucide React

**Database**
- PostgreSQL

## Project Structure

```text
DATASTRAW-Roster/
├── backend/
│   ├── app/
│   ├── alembic/
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── docs/
├── sample-data/
├── .gitignore
└── README.md
```

## Local Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd DATASTRAW-Roster
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend folder with your PostgreSQL credentials:

```env
DATABASE_USER=your_database_user
DATABASE_PASSWORD=your_database_password
DATABASE_HOST=127.0.0.1
DATABASE_PORT=5432
DATABASE_NAME=your_database_name
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend: http://localhost:5173

## Environment Variables

Never commit `.env` files or database credentials to GitHub.

For deployment, configure the backend `DATABASE_URL` and frontend `VITE_API_URL` using the hosting provider's environment settings.

## Project Status

Core backend APIs and frontend roster management pages are implemented. Local development and database connectivity have been tested.

## License

This project is developed for educational and portfolio purposes.