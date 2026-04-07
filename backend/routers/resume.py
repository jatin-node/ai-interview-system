from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from datetime import datetime
from bson import ObjectId
import re
import os
import spacy

from database import get_db, RESUMES_COLLECTION
from dependencies import require_user

router = APIRouter(prefix="/resume", tags=["resume"])

try:
    nlp = spacy.load("en_core_web_sm")
except:
    nlp = None


# ======================
# CLEAN TEXT
# ======================
def clean_text(text):
    text = re.sub(r"[^\x00-\x7F]+", " ", text)
    text = re.sub(r"([a-z])([A-Z])", r"\1 \2", text)
    text = re.sub(r"[•◦]", "\n", text)
    text = re.sub(r"\s+", " ", text)
    return text


# ======================
# SKILLS
# ======================
def extract_skills(text):
    skills = ["python","java","react","node","mongodb","sql","aws","docker","next.js"]
    text = text.lower()
    return list(set([s for s in skills if s in text]))


# ======================
# PROJECTS
# ======================
def extract_projects(text):
    if not nlp:
        return []

    doc = nlp(text)
    projects = []

    for sent in doc.sents:
        s = sent.text.strip()

        if len(s) > 40 and any(w in s.lower() for w in ["built","developed","created"]):
            projects.append(s)

    return projects[:5]


# ======================
# EXPERIENCE
# ======================
def extract_experience(text):
    return list(set(re.findall(
        r"(developer|engineer|intern)[^\.]{0,80}",
        text.lower()
    )))[:5]


# ======================
# PARSE
# ======================
async def parse_resume(text):

    text = clean_text(text)

    return {
        "skills": extract_skills(text),
        "projects": extract_projects(text),
        "experience": extract_experience(text)
    }


# ======================
# SERIALIZE
# ======================
def serialize(r):
    return {
        "id": str(r["_id"]),
        "user_id": str(r["user_id"]),
        "file_name": r["file_name"],
        "parsed_data": r["parsed_data"],
        "created_at": r["created_at"]
    }


# ======================
# UPLOAD
# ======================
@router.post("/upload")
async def upload_resume(file: UploadFile = File(...), user=Depends(require_user)):

    db = get_db()

    path = f"./temp_{file.filename}"

    with open(path, "wb") as f:
        f.write(await file.read())

    import pdfplumber
    with pdfplumber.open(path) as pdf:
        text = "\n".join(p.extract_text() or "" for p in pdf.pages)

    parsed = await parse_resume(text)

    db[RESUMES_COLLECTION].insert_one({
        "user_id": ObjectId(user["sub"]),
        "file_name": file.filename,
        "parsed_data": parsed,
        "created_at": datetime.utcnow()
    })

    os.remove(path)

    return {"success": True}


# ======================
# GET ALL
# ======================
@router.get("/")
async def get_resumes(user=Depends(require_user)):

    db = get_db()

    resumes = list(
        db[RESUMES_COLLECTION]
        .find({"user_id": ObjectId(user["sub"])})
        .sort("created_at", -1)
    )

    return {"resumes": [serialize(r) for r in resumes]}


# ======================
# DELETE
# ======================
@router.delete("/{resume_id}")
async def delete_resume(resume_id: str, user=Depends(require_user)):

    db = get_db()

    db[RESUMES_COLLECTION].delete_one({
        "_id": ObjectId(resume_id),
        "user_id": ObjectId(user["sub"])
    })

    return {"success": True}