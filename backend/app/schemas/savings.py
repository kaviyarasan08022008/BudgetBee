from datetime import date as date_type
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict

class SavingsGoalBase(BaseModel):
    name: str
    target_amount: float = Field(..., gt=0)
    target_date: Optional[date_type] = None

class SavingsGoalCreate(SavingsGoalBase):
    current_amount: Optional[float] = Field(0.0, ge=0)

class SavingsGoalUpdate(BaseModel):
    name: Optional[str] = None
    target_amount: Optional[float] = Field(None, gt=0)
    target_date: Optional[date_type] = None
    current_amount: Optional[float] = Field(None, ge=0)

class SavingsContribution(BaseModel):
    amount: float = Field(..., gt=0)

class SavingsGoalOut(SavingsGoalBase):
    id: int
    user_id: int
    current_amount: float
    is_completed: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
