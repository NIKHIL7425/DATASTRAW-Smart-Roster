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

## Tell Us How You Think

### 1. How did you model employees, brands, processes, pods, and their relationships?

I designed the system using a relational database with PostgreSQL and SQLAlchemy. Employees, brands, processes, and pods are maintained as separate entities.

Assignments connect employees to brand-process requirements and pods. The brand-process relationship stores operational requirements such as minimum staffing, working days, calendar type, and whether the brand operates on Sundays or public holidays.

I also created separate records for employee availability, leaves, holidays, rosters, and roster entries. This structure keeps the data organised, reduces duplication, and makes it easier to add new employees, brands, and processes.

### 2. How does your system generate a roster and determine whether it satisfies the required constraints?

The system supports monthly roster management. A roster is associated with a month and year, and roster entries store the employee, assignment, work date, status, and shift.

Roster planning uses configured assignments and operational requirements, along with employee availability, leave information, holidays, and working-day rules. Validation is used to identify scheduling issues and check whether the roster meets the required staffing conditions.

This approach helps operations managers review the schedule and identify problems before finalising it.

### 3. How did you handle the difference between single-resource brands and brands with multiple employees?

I handled this through configurable brand-process assignments and minimum staffing requirements.

For a single-resource brand, the requirement can be configured for one employee. For a brand that needs multiple employees, the minimum staffing requirement can be increased and multiple employees can be assigned.

This makes the system flexible enough to support different brand sizes and operational requirements without creating separate scheduling structures for each type of brand.

### 4. What happens when an employee manages all processes for a brand but is unavailable on a required working day?

Employee availability, approved leave, and working-day requirements are maintained separately so that scheduling conflicts can be identified.

If an employee responsible for a required process is unavailable, the system should identify the resulting coverage gap during roster validation. The operations manager can then review the assignment and consider an available replacement,