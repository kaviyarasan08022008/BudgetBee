import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .database import engine, Base
# Import models to ensure they are registered on Base
from .models import (
    User,
    Category,
    Income,
    Expense,
    Transaction,
    Budget,
    SavingsGoal,
    Notification
)
from .routers import (
    auth_router,
    user_router,
    income_router,
    expense_router,
    transactions_router,
    categories_router,
    budget_router,
    savings_router,
    notifications_router,
    reports_router
)

# Initialize Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Personal Finance Manager API",
    description="API for managing personal finance, tracking income/expenses, budgets, savings goals, and generating analytics reports.",
    version="1.0.0"
)

# CORS configuration to allow local and deployed frontend access
raw_origins = os.getenv("CORS_ORIGINS", "*").strip()
if raw_origins == "*":
    allowed_origins = ["*"]
    allow_credentials = False
else:
    allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    allow_credentials = True

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount the avatars uploads directory (use /tmp on Vercel read-only filesystem)
if os.getenv("VERCEL"):
    AVATAR_DIR = "/tmp/budgetbee_avatars"
else:
    AVATAR_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "assets", "avatars"))
os.makedirs(AVATAR_DIR, exist_ok=True)
app.mount("/assets/avatars", StaticFiles(directory=AVATAR_DIR), name="avatars")

# Register routers
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(income_router)
app.include_router(expense_router)
app.include_router(transactions_router)
app.include_router(categories_router)
app.include_router(budget_router)
app.include_router(savings_router)
app.include_router(notifications_router)
app.include_router(reports_router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "Personal Finance Manager API",
        "docs": "/docs"
    }
