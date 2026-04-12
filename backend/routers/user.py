from datetime import datetime

from fastapi import APIRouter, Depends, File, UploadFile
from pydantic import BaseModel, Field

from core import success_response
from core.dependencies import get_current_active_user
from models.user import User
from services.cloudinary_service import upload_file

router = APIRouter(prefix="/users", tags=["Users"])


class ProfileUpdateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    target_role: str | None = None
    experience_level: str
    current_skills: list[str] = Field(default_factory=list)


@router.get("/profile")
async def get_profile(current_user: User = Depends(get_current_active_user)):
    return success_response(current_user.public_dict())


@router.put("/profile")
async def update_profile(payload: ProfileUpdateRequest, current_user: User = Depends(get_current_active_user)):
    current_user.name = payload.name
    current_user.target_role = payload.target_role
    current_user.experience_level = payload.experience_level
    current_user.current_skills = payload.current_skills
    current_user.updated_at = datetime.utcnow()
    await current_user.save()
    return success_response(current_user.public_dict())


@router.post("/profile/photo")
async def upload_profile_photo(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
):
    file_bytes = await file.read()
    photo_url = await upload_file(file_bytes, file.filename or "profile-photo", "resume-iq/profile-photos")
    current_user.profile_photo_url = photo_url
    current_user.updated_at = datetime.utcnow()
    await current_user.save()
    return success_response({"profile_photo_url": photo_url})
