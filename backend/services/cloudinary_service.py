import os
from dotenv import load_dotenv
from cloudinary import config as cloudinary_config
from cloudinary.uploader import upload
from fastapi import UploadFile
from starlette.concurrency import run_in_threadpool
import tempfile
import os

load_dotenv()

CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME")
CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY")
CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET")

if not (CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET):
    raise EnvironmentError(
        "Cloudinary credentials are required. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    )

cloudinary_config(
    cloud_name=CLOUDINARY_CLOUD_NAME,
    api_key=CLOUDINARY_API_KEY,
    api_secret=CLOUDINARY_API_SECRET,
    secure=True,
)


import tempfile
import os

async def upload_video(file: UploadFile, folder="ai-interview-system/interview_videos"):
    content = await file.read()

    print("[DEBUG] received:", len(content))

    if len(content) < 5000:
        raise ValueError("Invalid video")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as temp:
        temp.write(content)
        path = temp.name

    try:
        def _upload():
            return upload(path, resource_type="video", folder=folder)

        result = await run_in_threadpool(_upload)
        return result["secure_url"]

    finally:
        os.remove(path)