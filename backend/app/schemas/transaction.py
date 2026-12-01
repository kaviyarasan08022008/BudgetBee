from datetime import date as date_type
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict

# Category Schemas
class CategoryBase(BaseModel):
    name: str
    type: str  # 'income' or 'expense'

class CategoryCreate(CategoryBase):
    pass

class CategoryOut(CategoryBase):
    id: int
    user_id: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)

# Income Schemas
class IncomeBase(BaseModel):
    amount: float = Field(..., gt=0)
    category_id: Optional[int] = None
    date: date_type
    description: Optional[str] = None

class IncomeCreate(IncomeBase):
    pass

class IncomeOut(IncomeBase):
    id: int
    user_id: int
    created_at: datetime
    category: Optional[CategoryOut] = None

    model_config = ConfigDict(from_attributes=True)

# Expense Schemas
class ExpenseBase(BaseModel):
    amount: float = Field(..., gt=0)
    category_id: Optional[int] = None
    date: date_type
    description: Optional[str] = None

class ExpenseCreate(ExpenseBase):
    pass

class ExpenseOut(ExpenseBase):
    id: int
    user_id: int
    created_at: datetime
    category: Optional[CategoryOut] = None

    model_config = ConfigDict(from_attributes=True)

# Transaction Schemas (Unified)
class TransactionOut(BaseModel):
    id: int
    user_id: int
    type: str  # 'income' or 'expense'
    amount: float
    category_id: Optional[int] = None
    date: date_type
    description: Optional[str] = None
    income_id: Optional[int] = None
    expense_id: Optional[int] = None
    created_at: datetime
    category: Optional[CategoryOut] = None

    model_config = ConfigDict(from_attributes=True)
