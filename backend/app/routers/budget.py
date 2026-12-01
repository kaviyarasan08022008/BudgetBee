import datetime
import calendar
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.budget import Budget
from ..models.transaction import Expense
from ..models.category import Category
from ..schemas.budget import BudgetCreate, BudgetUpdate, BudgetOut, BudgetStatus
from ..auth import get_current_user

router = APIRouter(prefix="/api/budgets", tags=["Budgets"])

@router.post("/", response_model=BudgetOut, status_code=status.HTTP_201_CREATED)
def create_budget(budget_data: BudgetCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Validate category exists
    category = db.query(Category).filter(
        Category.id == budget_data.category_id,
        (Category.user_id == current_user.id) | (Category.user_id == None),
        Category.type == "expense"
    ).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid expense category"
        )
        
    # Check if budget already exists for this category and month
    existing = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.category_id == budget_data.category_id,
        Budget.month == budget_data.month
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Budget already set for this category in {budget_data.month}. Update it instead."
        )
        
    new_budget = Budget(
        user_id=current_user.id,
        category_id=budget_data.category_id,
        limit_amount=budget_data.limit_amount,
        month=budget_data.month
    )
    db.add(new_budget)
    db.commit()
    db.refresh(new_budget)
    return new_budget

@router.get("/", response_model=List[BudgetOut])
def get_budgets(
    month: Optional[str] = Query(None, description="Filter by month (format: YYYY-MM)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Budget).filter(Budget.user_id == current_user.id)
    if month:
        query = query.filter(Budget.month == month)
    return query.order_by(Budget.month.desc(), Budget.id.desc()).all()

@router.put("/{id}", response_model=BudgetOut)
def update_budget(id: int, budget_data: BudgetUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    budget = db.query(Budget).filter(Budget.id == id, Budget.user_id == current_user.id).first()
    if not budget:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Budget not found"
        )
    budget.limit_amount = budget_data.limit_amount
    db.commit()
    db.refresh(budget)
    return budget

@router.delete("/{id}", status_code=status.HTTP_200_OK)
def delete_budget(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    budget = db.query(Budget).filter(Budget.id == id, Budget.user_id == current_user.id).first()
    if not budget:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Budget not found"
        )
    db.delete(budget)
    db.commit()
    return {"message": "Budget deleted successfully"}

@router.get("/status", response_model=List[BudgetStatus])
def get_budget_status(
    month: Optional[str] = Query(None, description="Month format: YYYY-MM. Defaults to current month"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not month:
        month = datetime.date.today().strftime("%Y-%m")
        
    # Get all budgets for the month
    budgets = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month == month
    ).all()
    
    # Calculate date range from month string
    try:
        year_str, month_str = month.split("-")
        year, m_num = int(year_str), int(month_str)
        _, last_day = calendar.monthrange(year, m_num)
        start_date = datetime.date(year, m_num, 1)
        end_date = datetime.date(year, m_num, last_day)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid month format. Use YYYY-MM."
        )
        
    results = []
    for b in budgets:
        # Sum expenses in this category and month
        spent = db.query(Expense).filter(
            Expense.user_id == current_user.id,
            Expense.category_id == b.category_id,
            Expense.date >= start_date,
            Expense.date <= end_date
        ).all()
        spent_amount = sum(e.amount for e in spent)
        
        remaining = max(0.0, b.limit_amount - spent_amount)
        pct = (spent_amount / b.limit_amount * 100.0) if b.limit_amount > 0 else 0.0
        
        results.append(BudgetStatus(
            category_id=b.category_id,
            category_name=b.category.name if b.category else "Unknown",
            limit_amount=b.limit_amount,
            spent_amount=spent_amount,
            remaining_amount=remaining,
            percentage_used=pct
        ))
        
    return results
