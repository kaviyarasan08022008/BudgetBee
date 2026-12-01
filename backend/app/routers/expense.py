import datetime
import calendar
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.transaction import Expense, Transaction
from ..models.category import Category
from ..models.budget import Budget
from ..models.notification import Notification
from ..schemas.transaction import ExpenseCreate, ExpenseOut
from ..auth import get_current_user

router = APIRouter(prefix="/api/expenses", tags=["Expenses"])

def check_budget_limit(db: Session, user_id: int, category_id: int, expense_date: datetime.date, new_amount: float, current_expense_id: Optional[int] = None):
    month_str = expense_date.strftime("%Y-%m")
    
    # Get budget for this category and month
    budget = db.query(Budget).filter(
        Budget.user_id == user_id,
        Budget.category_id == category_id,
        Budget.month == month_str
    ).first()
    
    if not budget:
        return
        
    # Calculate date range for the month
    year, month = expense_date.year, expense_date.month
    _, last_day = calendar.monthrange(year, month)
    start_date = datetime.date(year, month, 1)
    end_date = datetime.date(year, month, last_day)
    
    # Query other expenses in the same category and month
    query = db.query(Expense).filter(
        Expense.user_id == user_id,
        Expense.category_id == category_id,
        Expense.date >= start_date,
        Expense.date <= end_date
    )
    
    if current_expense_id:
        query = query.filter(Expense.id != current_expense_id)
        
    total_spent = sum(e.amount for e in query.all()) + new_amount
    
    if total_spent > budget.limit_amount:
        category = db.query(Category).filter(Category.id == category_id).first()
        category_name = category.name if category else "Unknown"
        message = f"Budget Alert: You have exceeded your budget limit of ${budget.limit_amount:.2f} for '{category_name}' in {month_str}! Total spent: ${total_spent:.2f}."
        
        notification = Notification(
            user_id=user_id,
            message=message,
            type="budget_alert",
            is_read=False
        )
        db.add(notification)
        db.commit()

@router.post("/", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(expense_data: ExpenseCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verify category
    if expense_data.category_id:
        category = db.query(Category).filter(
            Category.id == expense_data.category_id,
            (Category.user_id == current_user.id) | (Category.user_id == None),
            Category.type == "expense"
        ).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid expense category"
            )
            
    # Create Expense
    new_expense = Expense(
        user_id=current_user.id,
        amount=expense_data.amount,
        category_id=expense_data.category_id,
        date=expense_data.date,
        description=expense_data.description
    )
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)
    
    # Create unified Transaction entry
    new_transaction = Transaction(
        user_id=current_user.id,
        type="expense",
        amount=expense_data.amount,
        category_id=expense_data.category_id,
        date=expense_data.date,
        description=expense_data.description,
        expense_id=new_expense.id
    )
    db.add(new_transaction)
    db.commit()
    
    # Run budget check
    if expense_data.category_id:
        check_budget_limit(db, current_user.id, expense_data.category_id, expense_data.date, expense_data.amount, new_expense.id)
        
    return new_expense

@router.get("/", response_model=List[ExpenseOut])
def get_expenses(
    start_date: Optional[datetime.date] = Query(None),
    end_date: Optional[datetime.date] = Query(None),
    category_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Expense).filter(Expense.user_id == current_user.id)
    
    # Apply filters
    if start_date:
        query = query.filter(Expense.date >= start_date)
    if end_date:
        query = query.filter(Expense.date <= end_date)
    if category_id:
        query = query.filter(Expense.category_id == category_id)
    if search:
        query = query.filter(Expense.description.ilike(f"%{search}%"))
        
    # Order descending
    expenses = query.order_by(Expense.date.desc(), Expense.id.desc()).offset(offset).limit(limit).all()
    return expenses

@router.get("/{id}", response_model=ExpenseOut)
def get_expense_detail(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == id, Expense.user_id == current_user.id).first()
    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense record not found"
        )
    return expense

@router.put("/{id}", response_model=ExpenseOut)
def update_expense(id: int, expense_data: ExpenseCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == id, Expense.user_id == current_user.id).first()
    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense record not found"
        )
        
    # Verify category
    if expense_data.category_id:
        category = db.query(Category).filter(
            Category.id == expense_data.category_id,
            (Category.user_id == current_user.id) | (Category.user_id == None),
            Category.type == "expense"
        ).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid expense category"
            )
            
    # Update fields
    expense.amount = expense_data.amount
    expense.category_id = expense_data.category_id
    expense.date = expense_data.date
    expense.description = expense_data.description
    
    # Sync with Transaction
    transaction = db.query(Transaction).filter(Transaction.expense_id == id).first()
    if transaction:
        transaction.amount = expense_data.amount
        transaction.category_id = expense_data.category_id
        transaction.date = expense_data.date
        transaction.description = expense_data.description
    else:
        transaction = Transaction(
            user_id=current_user.id,
            type="expense",
            amount=expense_data.amount,
            category_id=expense_data.category_id,
            date=expense_data.date,
            description=expense_data.description,
            expense_id=id
        )
        db.add(transaction)
        
    db.commit()
    
    # Run budget check
    if expense_data.category_id:
        check_budget_limit(db, current_user.id, expense_data.category_id, expense_data.date, expense_data.amount, id)
        
    db.refresh(expense)
    return expense

@router.delete("/{id}", status_code=status.HTTP_200_OK)
def delete_expense(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    expense = db.query(Expense).filter(Expense.id == id, Expense.user_id == current_user.id).first()
    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense record not found"
        )
        
    transaction = db.query(Transaction).filter(Transaction.expense_id == id).first()
    if transaction:
        db.delete(transaction)
        
    db.delete(expense)
    db.commit()
    return {"message": "Expense record deleted successfully"}
