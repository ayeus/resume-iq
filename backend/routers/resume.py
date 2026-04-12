import asyncio
from pathlib import Path

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, File, Form, UploadFile
from pydantic import BaseModel

from core import AppException, success_response
from core.dependencies import get_current_active_user
from models.resume import Resume
from models.user import User
from services.cloudinary_service import upload_file
from services.nlp.extractor import extract_text_from_docx, extract_text_from_pdf, parse_resume_content

try:
    import magic
except ImportError:
    magic = None

router = APIRouter(prefix="/resumes", tags=["Resumes"])

ALLOWED_MIME_TYPES = {
    "application/pdf": "pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
}
MAX_FILE_SIZE = 10 * 1024 * 1024


class UpdateResumeRequest(BaseModel):
    label: str | None = None


def _detect_mime_type(file_bytes: bytes, filename: str) -> str:
    if magic is not None:
        detected = magic.from_buffer(file_bytes, mime=True)
        if detected in ALLOWED_MIME_TYPES:
            return detected
    lowered = filename.lower()
    if file_bytes.startswith(b"%PDF") or lowered.endswith(".pdf"):
        return "application/pdf"
    if file_bytes.startswith(b"PK") or lowered.endswith(".docx"):
        return "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    return "application/octet-stream"


async def _get_resume_for_user(resume_id: str, user: User) -> Resume:
    resume = await Resume.get(PydanticObjectId(resume_id), fetch_links=True)
    if resume is None or str(resume.user_id.id) != str(user.id) or resume.is_deleted:
        raise AppException("Resume not found", "RESUME_NOT_FOUND", 404)
    return resume


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    label: str | None = Form(default=None),
    current_user: User = Depends(get_current_active_user),
):
    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise AppException("File size must be 10MB or less", "FILE_TOO_LARGE", 413)

    mime_type = _detect_mime_type(file_bytes, file.filename or "")
    if mime_type not in ALLOWED_MIME_TYPES:
        raise AppException("Only PDF and DOCX files are supported", "INVALID_FILE_TYPE", 415)

    original_file_url = await upload_file(file_bytes, file.filename or "resume", "resume-iq/resumes")

    if mime_type == "application/pdf":
        extracted_text = await asyncio.to_thread(extract_text_from_pdf, file_bytes)
    else:
        extracted_text = await asyncio.to_thread(extract_text_from_docx, file_bytes)

    if not extracted_text.strip():
        raise AppException("Could not extract text from the uploaded file", "TEXT_EXTRACTION_FAILED", 422)

    parsed = await asyncio.to_thread(parse_resume_content, extracted_text)
    resume = Resume(
        user_id=current_user,
        filename=file.filename or f"resume{Path(file.filename or '').suffix}",
        original_file_url=original_file_url,
        extracted_text=extracted_text,
        parsed=parsed,
        label=label,
    )
    await resume.insert()

    return success_response(
        {
            "resume_id": str(resume.id),
            "resume": resume.public_dict(),
        }
    )


@router.get("")
async def list_resumes(current_user: User = Depends(get_current_active_user)):
    resumes = (
        await Resume.find(Resume.user_id.id == current_user.id, Resume.is_deleted == False)
        .sort(-Resume.created_at)
        .to_list()
    )
    return success_response({"items": [resume.public_dict() for resume in resumes]})


@router.get("/{resume_id}")
async def get_resume(resume_id: str, current_user: User = Depends(get_current_active_user)):
    resume = await _get_resume_for_user(resume_id, current_user)
    return success_response(resume.public_dict())


@router.patch("/{resume_id}")
async def update_resume(resume_id: str, payload: UpdateResumeRequest, current_user: User = Depends(get_current_active_user)):
    resume = await _get_resume_for_user(resume_id, current_user)
    resume.label = payload.label
    await resume.save()
    return success_response(resume.public_dict())


@router.delete("/{resume_id}")
async def delete_resume(resume_id: str, current_user: User = Depends(get_current_active_user)):
    resume = await _get_resume_for_user(resume_id, current_user)
    resume.is_deleted = True
    await resume.save()
    return success_response({"message": "Resume deleted successfully"})
