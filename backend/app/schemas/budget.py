import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from .transaction import CategoryOut

class BudgetBase(BaseModel):
    category_id: int
    limit_amount: float = Field(..., gt=0)
    month: str  # Format: YYYY-MM

class BudgetCreate(BudgetBase):
    pass

class BudgetUpdate(BaseModel):
    limit_amount: float = Field(..., gt=0)

class BudgetOut(BudgetBase):
    id: int
    user_id: int
    created_at: datetime.datetime
    category: Optional[CategoryOut] = None

    model_config = ConfigDict(from_attributes=True)

class BudgetStatus(BaseModel):
    category_id: int
    category_name: str
    limit_amount: float
    spent_amount: float
    remaining_amount: float
    percentage_used: float
