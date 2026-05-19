from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from pymongo.errors import PyMongoError

from app.schemas.auth_schema import (
    CurrentUserResponse,
    TokenResponse,
    UserLogin,
    UserRegister,
)
from app.services.auth_service import DuplicateUserError, authenticate_user, register_user
from app.utils.jwt_handler import create_access_token, get_current_user


router = APIRouter(tags=["Authentication"])


def create_login_response(email: str, password: str) -> dict:
    """Validate credentials and return a bearer token response."""
    try:
        user = authenticate_user(email, password)
    except (PyMongoError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not log in user.",
        )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user["email"]})

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


@router.post("/register")
def register(user_data: UserRegister):
    try:
        register_user(
            username=user_data.username,
            email=user_data.email,
            password=user_data.password,
        )
        return {"message": "User registered successfully"}
    except DuplicateUserError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        )
    except (PyMongoError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not register user.",
        )


@router.post("/login", response_model=TokenResponse)
def login(login_data: UserLogin):
    return create_login_response(login_data.email, login_data.password)


@router.post("/token", response_model=TokenResponse, include_in_schema=False)
def swagger_login(form_data: OAuth2PasswordRequestForm = Depends()):
    # Swagger's OAuth2 form calls the field "username"; use the email there.
    return create_login_response(form_data.username, form_data.password)


@router.get("/me", response_model=CurrentUserResponse)
def read_current_user(current_user: dict = Depends(get_current_user)):
    return {
        "username": current_user["username"],
        "email": current_user["email"],
    }
