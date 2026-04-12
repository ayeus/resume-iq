from datetime import datetime

from core import AppException
from core.security import hash_password, verify_password
from models.user import User


def normalize_email(email: str) -> str:
    return email.strip().lower()


def validate_password_strength(password: str) -> None:
    if len(password) < 8:
        raise AppException("Password must be at least 8 characters long", "WEAK_PASSWORD", 422)
    if not any(char.isdigit() for char in password):
        raise AppException("Password must contain at least one number", "WEAK_PASSWORD", 422)


async def create_user(name: str, email: str, password: str) -> User:
    normalized_email = normalize_email(email)
    existing_user = await User.find_one(User.email == normalized_email)
    if existing_user:
        raise AppException("Email is already registered", "EMAIL_ALREADY_USED", 409)

    validate_password_strength(password)

    user = User(
        name=name.strip(),
        email=normalized_email,
        hashed_password=hash_password(password),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    await user.insert()
    return user


async def authenticate_user(email: str, password: str) -> User:
    normalized_email = normalize_email(email)
    user = await User.find_one(User.email == normalized_email)
    if user is None or not user.hashed_password:
        raise AppException("Invalid email or password", "INVALID_CREDENTIALS", 401)
    if not verify_password(password, user.hashed_password):
        raise AppException("Invalid email or password", "INVALID_CREDENTIALS", 401)
    return user
