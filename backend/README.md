# BudgetBee - Personal Finance Manager

A modern, responsive, full-stack Personal Finance Manager web application designed to help users track their income, expenses, budgets, savings goals, and financial analytics.

## Tech Stack

*   **Frontend:** HTML5, Tailwind CSS (via CDN), Vanilla JavaScript, Fetch API, ApexCharts
*   **Backend:** Python, FastAPI, SQLAlchemy ORM, SQLite (local) / PostgreSQL (production)
*   **Security:** JWT Authentication, bcrypt password hashing, input validation

---

## Project Structure

```
d:\BudgetBee/
├── frontend/             # HTML, CSS, and Vanilla JS files
│   ├── index.html        # Landing page
│   ├── login.html        # Sign in form
│   ├── register.html     # Sign up form
│   ├── dashboard.html    # Main stats dashboard
│   ├── income.html       # Income tracking
│   ├── expenses.html     # Expense tracking
│   ├── budget.html       # Monthly budget targets
│   ├── savings.html      # Savings targets progress
│   ├── reports.html      # Graphical analytics & charts
│   ├── profile.html      # Info edit & avatar upload
│   ├── css/style.css     # Custom animations & glassmorphism
│   └── js/               # Page controllers & shared libraries
├── backend/              # Python FastAPI project
│   ├── app/
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic validation schemas
│   │   ├── routers/      # API routers & endpoints
│   │   ├── database.py   # SQLAlchemy configurations
│   │   ├── auth.py       # JWT & password crypt helpers
│   │   └── main.py       # FastAPI application initialiser
│   ├── main.py           # Programmatic server startup script
│   └── .env              # Backend configuration parameters
├── requirements.txt      # Python dependencies
└── README.md
```

---

## Features

1.  **User Authentication:** Complete user registration, password encryption, secure token login, session validation, and logout.
2.  **Dashboard Hub:** Key stats (Current Balance, Total Income, Total Expenses, Budget alerts), interactive charts, recent transaction lists, and quick action shortcuts.
3.  **Income & Expenses:** Full CRUD endpoints with date range filters, search, and pagination.
4.  **Categorical Budgets:** Set spending limits per category for any month and receive automated budget threshold notifications.
5.  **Savings Targets:** Define goals (e.g. Save $5,000 for Laptop), contribution logging, milestone status, and goal achieved notifications.
6.  **Advanced Analytics:** Interactive area cashflow trends, categorical ratio donuts, and budget adherence logs using ApexCharts.
7.  **Profile Customisation:** Edit personal details, upload custom avatars, and update passwords.

---

## Setup & Running Guide

### 1. Backend Setup

You can run the backend server using the virtual environment created in this project.

1.  Open a terminal inside the workspace directory (`d:\BudgetBee`).
2.  Activate the virtual environment:
    *   **PowerShell:** `.venv\Scripts\Activate.ps1`
    *   **CMD:** `.venv\Scripts\activate.bat`
3.  Install dependencies (if not done): `pip install -r requirements.txt`
4.  Navigate to `backend` and start the server:
    ```bash
    cd backend
    python main.py
    ```
5.  The backend REST API server will run at `http://127.0.0.1:8000`.
6.  Open `http://127.0.0.1:8000/docs` in your browser to view the **Swagger UI** for testing REST API endpoints.

#### Database Configurations:
By default, the backend connects to a local **SQLite** database (`finance_manager.db` in the `backend/` folder) for zero-configuration local runs.
To swap to a **PostgreSQL** database:
1.  Open `backend/.env`.
2.  Update the `DATABASE_URL` parameter to your PostgreSQL connection string:
    ```ini
    DATABASE_URL=postgresql://user:password@localhost:5432/dbname
    ```
3.  FastAPI will automatically create tables on PostgreSQL on the next startup.

---

### 2. Frontend Setup

Since the frontend is built using standard HTML5 + Vanilla JS, it can be served using any simple HTTP server:

*   **Option A: Python server (Simple)**
    Open a new terminal at `d:\BudgetBee\frontend` and run:
    ```bash
    python -m http.server 3000
    ```
    Open `http://localhost:3000` in your web browser.

*   **Option B: VS Code Live Server**
    If you use VS Code / Antigravity IDE, right-click `frontend/index.html` and click **Open with Live Server**.
