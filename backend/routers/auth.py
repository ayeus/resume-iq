import json
from datetime import datetime
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Depends, Query
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, EmailStr, Field

from config import get_settings
from core import AppException, success_response
from core.dependencies import get_current_active_user
from core.security import create_access_token, create_refresh_token, decode_token
from models.user import User
from services.auth_service import authenticate_user, create_user

router = APIRouter(prefix="/auth", tags=["Auth"])
settings = get_settings()


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


async def _get_or_create_oauth_user(email: str, name: str | None, provider_id: str | None = None) -> User:
    normalized_email = email.strip().lower()
    user = await User.find_one(User.email == normalized_email)
    if user is not None:
        if provider_id and not user.google_id:
            user.google_id = provider_id
            user.is_verified = True
            user.updated_at = datetime.utcnow()
            await user.save()
        return user

    user = User(
        name=(name or email.split("@")[0]).strip(),
        email=normalized_email,
        hashed_password=None,
        google_id=provider_id,
        is_verified=True,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    await user.insert()
    return user


def _build_frontend_auth_redirect(user: User) -> RedirectResponse:
    params = urlencode(
        {
            "access_token": create_access_token({"sub": str(user.id)}),
            "refresh_token": create_refresh_token({"sub": str(user.id)}),
            "user": json.dumps(user.public_dict(), default=str),
        }
    )
    return RedirectResponse(url=f"{settings.FRONTEND_URL}/auth/callback?{params}", status_code=302)


@router.post("/signup")
async def signup(payload: SignupRequest):
    user = await create_user(payload.name, payload.email, payload.password)
    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})
    return success_response(
        {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": user.public_dict(),
        }
    )


@router.post("/login")
async def login(payload: LoginRequest):
    user = await authenticate_user(payload.email, payload.password)
    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})
    return success_response(
        {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": user.public_dict(),
        }
    )


@router.post("/refresh")
async def refresh_token(payload: RefreshRequest):
    decoded = decode_token(payload.refresh_token)
    if decoded.get("type") != "refresh":
        raise AppException("Refresh token required", "INVALID_TOKEN_TYPE", 401)
    user = await User.get(decoded.get("sub"))
    if user is None:
        raise AppException("User not found", "USER_NOT_FOUND", 404)
    return success_response(
        {
            "access_token": create_access_token({"sub": str(user.id)}),
            "token_type": "bearer",
        }
    )


@router.post("/logout")
async def logout():
    return success_response({"message": "Logged out successfully"})


@router.get("/me")
async def me(current_user: User = Depends(get_current_active_user)):
    return success_response(current_user.public_dict())


@router.get("/google")
async def google_login():
    if not settings.GOOGLE_CLIENT_ID:
        raise AppException("Google OAuth is not configured", "GOOGLE_OAUTH_NOT_CONFIGURED", 503)

    params = urlencode(
        {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "offline",
        }
    )
    return RedirectResponse(url=f"https://accounts.google.com/o/oauth2/v2/auth?{params}", status_code=302)


@router.get("/google/callback")
async def google_callback(code: str = Query(...)):
    async with httpx.AsyncClient(timeout=30.0) as client:
        token_response = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uri": settings.GOOGLE_REDIRECT_URI,
                "grant_type": "authorization_code",
            },
        )
        token_response.raise_for_status()
        access_token = token_response.json().get("access_token")

        userinfo_response = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        userinfo_response.raise_for_status()
        payload = userinfo_response.json()

    user = await _get_or_create_oauth_user(
        email=payload["email"],
        name=payload.get("name"),
        provider_id=payload.get("sub"),
    )
    return _build_frontend_auth_redirect(user)


@router.get("/linkedin")
async def linkedin_login():
    if not settings.LINKEDIN_CLIENT_ID:
        raise AppException("LinkedIn OAuth is not configured", "LINKEDIN_OAUTH_NOT_CONFIGURED", 503)

    params = urlencode(
        {
            "response_type": "code",
            "client_id": settings.LINKEDIN_CLIENT_ID,
            "redirect_uri": settings.LINKEDIN_REDIRECT_URI,
            "scope": "openid profile email",
        }
    )
    return RedirectResponse(url=f"https://www.linkedin.com/oauth/v2/authorization?{params}", status_code=302)


@router.get("/linkedin/callback")
async def linkedin_callback(code: str = Query(...)):
    async with httpx.AsyncClient(timeout=30.0) as client:
        token_response = await client.post(
            "https://www.linkedin.com/oauth/v2/accessToken",
            data={
                "grant_type": "authorization_code",
                "code": code,
                "client_id": settings.LINKEDIN_CLIENT_ID,
                "client_secret": settings.LINKEDIN_CLIENT_SECRET,
                "redirect_uri": settings.LINKEDIN_REDIRECT_URI,
            },
        )
        token_response.raise_for_status()
        access_token = token_response.json().get("access_token")

        userinfo_response = await client.get(
            "https://api.linkedin.com/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        userinfo_response.raise_for_status()
        payload = userinfo_response.json()

    user = await _get_or_create_oauth_user(
        email=payload["email"],
        name=payload.get("name"),
    )
    return _build_frontend_auth_redirect(user)
