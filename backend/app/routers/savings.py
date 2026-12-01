from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..models.savings import SavingsGoal
from ..models.notification import Notification
from ..schemas.savings import SavingsGoalCreate, SavingsGoalUpdate, SavingsGoalOut, SavingsContribution
from ..auth import get_current_user

router = APIRouter(prefix="/api/savings", tags=["Savings Goals"])

@router.post("/", response_model=SavingsGoalOut, status_code=status.HTTP_201_CREATED)
def create_goal(goal_data: SavingsGoalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_goal = SavingsGoal(
        user_id=current_user.id,
        name=goal_data.name,
        target_amount=goal_data.target_amount,
        current_amount=goal_data.current_amount or 0.0,
        target_date=goal_data.target_date,
        is_completed=False
    )
    
    # Check if target is already met
    if new_goal.current_amount >= new_goal.target_amount:
        new_goal.is_completed = True
        
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)
    
    if new_goal.is_completed:
        # Create achievements alert
        notification = Notification(
            user_id=current_user.id,
            message=f"Congratulations! You've achieved your savings goal '{new_goal.name}' of ${new_goal.target_amount:.2f}!",
            type="goal_achieved",
            is_read=False
        )
        db.add(notification)
        db.commit()
        db.refresh(new_goal)
        
    return new_goal

@router.get("/", response_model=List[SavingsGoalOut])
def get_goals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(SavingsGoal).filter(SavingsGoal.user_id == current_user.id).order_by(SavingsGoal.is_completed, SavingsGoal.id.desc()).all()

@router.put("/{id}", response_model=SavingsGoalOut)
def update_goal(id: int, goal_data: SavingsGoalUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    goal = db.query(SavingsGoal).filter(SavingsGoal.id == id, SavingsGoal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Savings goal not found"
        )
        
    if goal_data.name is not None:
        goal.name = goal_data.name
    if goal_data.target_amount is not None:
        goal.target_amount = goal_data.target_amount
    if goal_data.target_date is not None:
        goal.target_date = goal_data.target_date
    if goal_data.current_amount is not None:
        goal.current_amount = goal_data.current_amount
        
    # Recalculate completeness
    was_completed = goal.is_completed
    if goal.current_amount >= goal.target_amount:
        goal.is_completed = True
    else:
        goal.is_completed = False
        
    db.commit()
    db.refresh(goal)
    
    # Send notification if achievement is newly unlocked
    if goal.is_completed and not was_completed:
        notification = Notification(
            user_id=current_user.id,
            message=f"Congratulations! You've achieved your savings goal '{goal.name}' of ${goal.target_amount:.2f}!",
            type="goal_achieved",
            is_read=False
        )
        db.add(notification)
        db.commit()
        db.refresh(goal)
        
    return goal

@router.post("/{id}/progress", response_model=SavingsGoalOut)
def add_contribution(id: int, contrib: SavingsContribution, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    goal = db.query(SavingsGoal).filter(SavingsGoal.id == id, SavingsGoal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Savings goal not found"
        )
        
    was_completed = goal.is_completed
    goal.current_amount += contrib.amount
    
    if goal.current_amount >= goal.target_amount:
        goal.is_completed = True
        
    db.commit()
    db.refresh(goal)
    
    if goal.is_completed and not was_completed:
        notification = Notification(
            user_id=current_user.id,
            message=f"Congratulations! You've achieved your savings goal '{goal.name}' of ${goal.target_amount:.2f}!",
            type="goal_achieved",
            is_read=False
        )
        db.add(notification)
        db.commit()
        db.refresh(goal)
        
    return goal

@router.delete("/{id}", status_code=status.HTTP_200_OK)
def delete_goal(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    goal = db.query(SavingsGoal).filter(SavingsGoal.id == id, SavingsGoal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Savings goal not found"
        )
    db.delete(goal)
    db.commit()
    return {"message": "Savings goal deleted successfully"}
