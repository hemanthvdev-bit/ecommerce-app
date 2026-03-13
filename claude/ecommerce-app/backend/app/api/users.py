from fastapi import APIRouter, Depends
from app.models.models import User
from app.schemas.schemas import UserOut
from app.services.auth_service import get_current_user

router = APIRouter()

@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
