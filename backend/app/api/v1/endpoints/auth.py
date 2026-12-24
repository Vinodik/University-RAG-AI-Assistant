from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, create_access_token
from app.schemas.auth import Token, RegisterRequest, LoginRequest
from app.schemas.user import UserRead, UserCreate
from app.repositories import user_repo
from app.api.v1.deps import get_current_user
from app.models.user import User

router = APIRouter()

@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(
    req: RegisterRequest,
    db: Session = Depends(get_db)
):
    existing = user_repo.get_user_by_email(db, email=req.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists."
        )
    user_in = UserCreate(
        name=req.name,
        email=req.email,
        password=req.password,
        role=req.role
    )
    user = user_repo.create_user(db, user_in)
    return user

@router.post("/login", response_model=Token)
def login(
    req: LoginRequest,
    db: Session = Depends(get_db)
):
    user = user_repo.get_user_by_email(db, email=req.email)
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user account.")

    access_token = create_access_token(subject=user.id)
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserRead)
def read_current_user(
    current_user: User = Depends(get_current_user)
):
    return current_user
