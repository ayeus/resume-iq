from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from core import AppException
from core.security import decode_token
from models.user import User

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> User:
    if credentials is None:
        raise AppException("Authentication required", "AUTH_REQUIRED", 401)

    payload = decode_token(credentials.credentials)
    if payload.get("type") != "access":
        raise AppException("Access token required", "INVALID_TOKEN_TYPE", 401)

    user_id = payload.get("sub")
    if not user_id:
        raise AppException("Token subject missing", "INVALID_TOKEN", 401)

    user = await User.get(user_id)
    if user is None:
        raise AppException("User not found", "USER_NOT_FOUND", 404)
    return user


async def get_current_active_user(user: User = Depends(get_current_user)) -> User:
    if not user.is_active:
        raise AppException("User account is inactive", "USER_INACTIVE", 403)
    return user
