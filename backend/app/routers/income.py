import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.transaction import Income, Transaction
from ..models.category import Category
from ..schemas.transaction import IncomeCreate, IncomeOut
from ..auth import get_current_user

router = APIRouter(prefix="/api/income", tags=["Income"])

@router.post("/", response_model=IncomeOut, status_code=status.HTTP_201_CREATED)
def create_income(income_data: IncomeCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verify category exists and belongs to the user or is global
    if income_data.category_id:
        category = db.query(Category).filter(
            Category.id == income_data.category_id,
            (Category.user_id == current_user.id) | (Category.user_id == None),
            Category.type == "income"
        ).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid income category"
            )
            
    # Create Income
    new_income = Income(
        user_id=current_user.id,
        amount=income_data.amount,
        category_id=income_data.category_id,
        date=income_data.date,
        description=income_data.description
    )
    db.add(new_income)
    db.commit()
    db.refresh(new_income)
    
    # Create unified Transaction entry
    new_transaction = Transaction(
        user_id=current_user.id,
        type="income",
        amount=income_data.amount,
        category_id=income_data.category_id,
        date=income_data.date,
        description=income_data.description,
        income_id=new_income.id
    )
    db.add(new_transaction)
    db.commit()
    
    return new_income

@router.get("/", response_model=List[IncomeOut])
def get_incomes(
    start_date: Optional[datetime.date] = Query(None),
    end_date: Optional[datetime.date] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Income).filter(Income.user_id == current_user.id)
    
    # Apply date filters
    if start_date:
        query = query.filter(Income.date >= start_date)
    if end_date:
        query = query.filter(Income.date <= end_date)
        
    # Apply search filter
    if search:
        query = query.filter(Income.description.ilike(f"%{search}%"))
        
    # Order by date descending, then limit/offset
    incomes = query.order_by(Income.date.desc(), Income.id.desc()).offset(offset).limit(limit).all()
    return incomes

@router.get("/{id}", response_model=IncomeOut)
def get_income_detail(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    income = db.query(Income).filter(Income.id == id, Income.user_id == current_user.id).first()
    if not income:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Income record not found"
        )
    return income

@router.put("/{id}", response_model=IncomeOut)
def update_income(id: int, income_data: IncomeCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    income = db.query(Income).filter(Income.id == id, Income.user_id == current_user.id).first()
    if not income:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Income record not found"
        )
        
    # Verify category
    if income_data.category_id:
        category = db.query(Category).filter(
            Category.id == income_data.category_id,
            (Category.user_id == current_user.id) | (Category.user_id == None),
            Category.type == "income"
        ).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid income category"
            )
            
    # Update Income
    income.amount = income_data.amount
    income.category_id = income_data.category_id
    income.date = income_data.date
    income.description = income_data.description
    
    # Update matching Transaction
    transaction = db.query(Transaction).filter(Transaction.income_id == id).first()
    if transaction:
        transaction.amount = income_data.amount
        transaction.category_id = income_data.category_id
        transaction.date = income_data.date
        transaction.description = income_data.description
    else:
        # Recreate if missing for some reason
        transaction = Transaction(
            user_id=current_user.id,
            type="income",
            amount=income_data.amount,
            category_id=income_data.category_id,
            date=income_data.date,
            description=income_data.description,
            income_id=id
        )
        db.add(transaction)
        
    db.commit()
    db.refresh(income)
    return income

@router.delete("/{id}", status_code=status.HTTP_200_OK)
def delete_income(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    income = db.query(Income).filter(Income.id == id, Income.user_id == current_user.id).first()
    if not income:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Income record not found"
        )
        
    # Cascades will handle deleting the transaction automatically because of user relationships or we can delete it explicitly.
    # We delete it explicitly just to make sure SQLite relationships behave correctly without relying on complex cascades.
    transaction = db.query(Transaction).filter(Transaction.income_id == id).first()
    if transaction:
        db.delete(transaction)
        
    db.delete(income)
    db.commit()
    return {"message": "Income record deleted successfully"}
