
from fastapi import FastAPI
from app.routers.employees import router as employee_router
from app.routers.brands import router as brand_router
from app.routers.processes import router as process_router
from app.routers.pods import router as pod_router
from app.routers.brand_processes import router as brand_process_router
from app.routers.assignments import router as assignment_router
from app.routers.availability import router as availability_router
from app.routers.leave import router as leave_router
from app.routers.holiday import router as holiday_router
from fastapi.middleware.cors import CORSMiddleware
from app.routers.rosters import router as roster_router
from app.routers.roster_entries import router as roster_entry_router

app = FastAPI(
    title="DATASTRAW Smart Roster Management",
    description="Intelligent employee roster management system",
    version="1.0.0"
)
app.include_router(employee_router)
app.include_router(brand_router)
app.include_router(process_router)
app.include_router(pod_router)
app.include_router(brand_process_router)
app.include_router(assignment_router)
app.include_router(availability_router)
app.include_router(leave_router)
app.include_router(holiday_router)
app.include_router(roster_router)
app.include_router(roster_entry_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://datastraw-smart-roster-flame.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to DATASTRAW Smart Roster Management System",
        "status": "Running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
