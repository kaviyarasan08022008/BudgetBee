import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..schemas.user import UserOut, UserUpdate, ChangePassword
from ..auth import get_current_user, verify_password, get_password_hash

router = APIRouter(prefix="/api/users", tags=["Users"])

# We'll save files to the frontend assets folder so that the frontend server can serve it directly
AVATAR_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "assets", "avatars"))

@router.get("/profile", response_model=UserOut)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/profile", response_model=UserOut)
def update_profile(profile_data: UserUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if profile_data.email:
        # Check if email is already taken
        existing = db.query(User).filter(User.email == profile_data.email, User.id != current_user.id).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already in use"
            )
        current_user.email = profile_data.email
        
    if profile_data.full_name:
        current_user.full_name = profile_data.full_name
        
    db.commit()
    db.refresh(current_user)
    return current_user

@router.put("/change-password", status_code=status.HTTP_200_OK)
def change_password(pass_data: ChangePassword, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not verify_password(pass_data.old_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect old password"
        )
        
    current_user.hashed_password = get_password_hash(pass_data.new_password)
    db.commit()
    return {"message": "Password changed successfully"}

@router.post("/profile/avatar")
async def upload_avatar(file: UploadFile = File(...), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only JPEG, PNG, GIF, and WEBP are allowed."
        )
        
    # Ensure directories exist
    os.makedirs(AVATAR_DIR, exist_ok=True)
    
    # Create unique filename
    file_ext = os.path.splitext(file.filename)[1]
    if not file_ext:
        # fallback extension
        file_ext = ".jpg"
    new_filename = f"{current_user.id}_{uuid.uuid4().hex}{file_ext}"
    file_path = os.path.join(AVATAR_DIR, new_filename)
    
    # Save the file
    try:
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )
        
    # Update profile pic URL (relative path from frontend perspective)
    avatar_url = f"assets/avatars/{new_filename}"
    current_user.profile_pic_url = avatar_url
    db.commit()
    db.refresh(current_user)
    
    return {"profile_pic_url": avatar_url, "message": "Avatar uploaded successfully"}
