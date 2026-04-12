import asyncio
import base64
from pathlib import Path

import cloudinary
import cloudinary.uploader

from config import get_settings


def _is_configured() -> bool:
    settings = get_settings()
    return all(
        [
            settings.CLOUDINARY_CLOUD_NAME,
            settings.CLOUDINARY_API_KEY,
            settings.CLOUDINARY_API_SECRET,
        ]
    )


def _configure_cloudinary() -> None:
    settings = get_settings()
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


async def upload_file(file_bytes: bytes, filename: str, folder: str) -> str:
    if not _is_configured():
        encoded = base64.urlsafe_b64encode(filename.encode("utf-8")).decode("utf-8").strip("=")
        return f"https://example.com/mock-cloudinary/{folder}/{encoded}"

    _configure_cloudinary()

    def uploader():
        result = cloudinary.uploader.upload(
            file_bytes,
            resource_type="auto",
            folder=folder,
            public_id=Path(filename).stem,
            use_filename=True,
            unique_filename=True,
            overwrite=False,
        )
        return result["secure_url"]

    return await asyncio.to_thread(uploader)


async def delete_file(public_id: str) -> bool:
    if not _is_configured():
        return True

    _configure_cloudinary()

    def deleter():
        result = cloudinary.uploader.destroy(public_id, resource_type="raw")
        return result.get("result") in {"ok", "not found"}

    return await asyncio.to_thread(deleter)
