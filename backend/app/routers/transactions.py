import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from ..database import get_db
from ..models.user import User
from ..models.transaction import Transaction
from ..models.category import Category
from ..schemas.transaction import TransactionOut, CategoryOut, CategoryCreate
from ..auth import get_current_user

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])
categories_router = APIRouter(prefix="/api/categories", tags=["Categories"])

@router.get("/", response_model=List[TransactionOut])
def get_transactions(
    type: Optional[str] = Query(None, description="Filter by type: 'income' or 'expense'"),
    category_id: Optional[int] = Query(None, description="Filter by category ID"),
    start_date: Optional[datetime.date] = Query(None, description="Filter from date"),
    end_date: Optional[datetime.date] = Query(None, description="Filter to date"),
    search: Optional[str] = Query(None, description="Search description"),
    sort_by: str = Query("date", description="Sort by field: 'date' or 'amount'"),
    sort_order: str = Query("desc", description="Sort order: 'asc' or 'desc'"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    
    # Filters
    if type:
        query = query.filter(Transaction.type == type)
    if category_id:
        query = query.filter(Transaction.category_id == category_id)
    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)
    if search:
        query = query.filter(Transaction.description.ilike(f"%{search}%"))
        
    # Sorting
    sort_attr = Transaction.date if sort_by == "date" else Transaction.amount
    if sort_order == "desc":
        query = query.order_by(desc(sort_attr), desc(Transaction.id))
    else:
        query = query.order_by(asc(sort_attr), asc(Transaction.id))
        
    transactions = query.offset(offset).limit(limit).all()
    return transactions

@categories_router.get("/", response_model=List[CategoryOut])
def get_categories(
    type: Optional[str] = Query(None, description="Filter by type: 'income' or 'expense'"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Category).filter((Category.user_id == current_user.id) | (Category.user_id == None))
    if type:
        query = query.filter(Category.type == type)
    return query.order_by(Category.name).all()

@categories_router.post("/", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_custom_category(
    category_data: CategoryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if category already exists for user (case insensitive)
    existing = db.query(Category).filter(
        Category.name.ilike(category_data.name),
        Category.type == category_data.type,
        ((Category.user_id == current_user.id) | (Category.user_id == None))
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category already exists"
        )
        
    new_category = Category(
        name=category_data.name,
        type=category_data.type,
        user_id=current_user.id
    )
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category
