import datetime
import calendar
from collections import defaultdict
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.transaction import Transaction, Income, Expense
from ..models.budget import Budget
from ..models.savings import SavingsGoal
from ..auth import get_current_user

router = APIRouter(prefix="/api/reports", tags=["Reports"])

@router.get("/summary")
def get_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Total Income
    total_income = db.query(Income).filter(Income.user_id == current_user.id).all()
    sum_income = sum(i.amount for i in total_income)
    
    # Total Expenses
    total_expenses = db.query(Expense).filter(Expense.user_id == current_user.id).all()
    sum_expenses = sum(e.amount for e in total_expenses)
    
    current_balance = sum_income - sum_expenses
    
    # Budgets active this month
    now = datetime.date.today()
    month_str = now.strftime("%Y-%m")
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id, Budget.month == month_str).all()
    total_budgeted = sum(b.limit_amount for b in budgets)
    
    # Calculate start and end date of current month
    _, last_day = calendar.monthrange(now.year, now.month)
    start_date = datetime.date(now.year, now.month, 1)
    end_date = datetime.date(now.year, now.month, last_day)
    
    budgeted_categories = [b.category_id for b in budgets]
    spent_in_budget = db.query(Expense).filter(
        Expense.user_id == current_user.id,
        Expense.category_id.in_(budgeted_categories),
        Expense.date >= start_date,
        Expense.date <= end_date
    ).all() if budgeted_categories else []
    sum_spent_in_budget = sum(e.amount for e in spent_in_budget)
    
    # Savings progress
    savings = db.query(SavingsGoal).filter(SavingsGoal.user_id == current_user.id).all()
    total_savings_target = sum(s.target_amount for s in savings)
    total_savings_current = sum(s.current_amount for s in savings)
    
    # Recent Transactions (top 5)
    recent = db.query(Transaction).filter(
        Transaction.user_id == current_user.id
    ).order_by(Transaction.date.desc(), Transaction.id.desc()).limit(5).all()
    
    recent_list = []
    for t in recent:
        recent_list.append({
            "id": t.id,
            "type": t.type,
            "amount": t.amount,
            "date": t.date.isoformat(),
            "description": t.description,
            "category_name": t.category.name if t.category else "Uncategorized"
        })
        
    return {
        "total_income": sum_income,
        "total_expenses": sum_expenses,
        "current_balance": current_balance,
        "budget_progress": {
            "total_budgeted": total_budgeted,
            "total_spent": sum_spent_in_budget,
            "percentage": (sum_spent_in_budget / total_budgeted * 100.0) if total_budgeted > 0 else 0.0
        },
        "savings_progress": {
            "target": total_savings_target,
            "current": total_savings_current,
            "percentage": (total_savings_current / total_savings_target * 100.0) if total_savings_target > 0 else 0.0
        },
        "recent_transactions": recent_list
    }

@router.get("/monthly")
def get_monthly_report(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    today = datetime.date.today()
    # Past 6 months range
    six_months_ago = today - datetime.timedelta(days=180)
    
    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= six_months_ago
    ).all()
    
    monthly_data = defaultdict(lambda: {"income": 0.0, "expense": 0.0})
    
    # Ensure all past 6 months exist in data structure
    for i in range(5, -1, -1):
        year = today.year
        month = today.month - i
        if month <= 0:
            month += 12
            year -= 1
        month_key = f"{year}-{month:02d}"
        monthly_data[month_key] = {"income": 0.0, "expense": 0.0}
        
    for t in transactions:
        m_key = t.date.strftime("%Y-%m")
        if m_key in monthly_data:
            monthly_data[m_key][t.type] += t.amount
            
    sorted_months = sorted(list(monthly_data.keys()))
    
    result = []
    for m in sorted_months:
        result.append({
            "month": m,
            "income": monthly_data[m]["income"],
            "expense": monthly_data[m]["expense"]
        })
        
    return result

@router.get("/category")
def get_category_report(
    type: str = Query("expense", description="Filter category report: 'income' or 'expense'"),
    month: Optional[str] = Query(None, description="Month format: YYYY-MM"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == type
    )
    
    if month:
        try:
            year_str, month_str = month.split("-")
            year, m_num = int(year_str), int(month_str)
            _, last_day = calendar.monthrange(year, m_num)
            start_date = datetime.date(year, m_num, 1)
            end_date = datetime.date(year, m_num, last_day)
            query = query.filter(Transaction.date >= start_date, Transaction.date <= end_date)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid month format. Use YYYY-MM."
            )
            
    transactions = query.all()
    
    category_totals = defaultdict(float)
    for t in transactions:
        cat_name = t.category.name if t.category else "Uncategorized"
        category_totals[cat_name] += t.amount
        
    return [{"category": k, "amount": v} for k, v in category_totals.items()]
