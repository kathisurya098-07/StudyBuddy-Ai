import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId
from app.database import get_collection
from app.config import settings
from app.middleware.auth_middleware import get_current_user
from app.services.auth_service import hash_password, verify_password
from app.schemas.user import UserResponse, UserUpdate, PasswordChange
from app.services.gemini_service import generate_json

router = APIRouter(prefix="/profile", tags=["Profile"])

@router.get("/stats")
async def get_profile_stats(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    
    # Query collections to compile aggregate stats
    docs_count = await get_collection("documents").count_documents({"userId": user_id})
    quizzes_count = await get_collection("quizzes").count_documents({"userId": user_id})
    flashcards_count = await get_collection("flashcards").count_documents({"userId": user_id})
    plans_count = await get_collection("study_plans").count_documents({"userId": user_id})
    
    return {
        "documents": docs_count,
        "quizzes": quizzes_count,
        "flashcards": flashcards_count,
        "studyPlans": plans_count
    }

@router.get("/dashboard-widgets")
async def get_dashboard_widgets(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    
    # 1. Fetch user's documents
    docs_col = get_collection("documents")
    quizzes_col = get_collection("quizzes")
    
    docs_cursor = docs_col.find({"userId": user_id}).sort("uploadDate", -1)
    documents = await docs_cursor.to_list(length=10)
    
    progress_list = []
    
    for doc in documents:
        doc_id = str(doc["_id"])
        # Find quizzes for this document
        quiz = await quizzes_col.find_one({"userId": user_id, "documentId": doc_id, "score": {"$ne": None}})
        if quiz:
            num_qs = len(quiz.get("questions", []))
            score = quiz.get("score", 0)
            percentage = int((score / num_qs) * 100) if num_qs > 0 else 0
        else:
            percentage = 0
        
        progress_list.append({
            "name": doc.get("filename", "Untitled Document"),
            "percentage": percentage
        })
        
    # If no documents, add default ones to show nice UI
    if not progress_list:
        progress_list = [
            {"name": "No documents uploaded yet", "percentage": 0}
        ]
        
    # 2. Get AI recommendations based on documents
    doc_names = [doc.get("filename") for doc in documents]
    
    # Check cache first to avoid Gemini API delays on every page load
    cache_col = get_collection("recommendations_cache")
    cache = await cache_col.find_one({"userId": user_id})
    
    if cache and cache.get("doc_count") == len(doc_names):
        return {
            "progress": progress_list,
            "recommendations": cache.get("recommendations", [])
        }
        
    prompt = f"""Based on the user's uploaded study materials: {doc_names}
Generate 2 actionable and personalized study recommendations.
Return ONLY a valid JSON list of objects with this exact structure:
[
  {{
    "icon": "📅",
    "title": "Short title",
    "text": "Detailed tip of 15-20 words"
  }}
]"""
    
    fallback_recs = [
        {
            "icon": "📅",
            "title": "Upload PDF",
            "text": "Start by uploading your first PDF document to generate study plans and quizzes."
        },
        {
            "icon": "🧠",
            "title": "Active Recall",
            "text": "Try summarizing your documents and generating quizzes to test your learning progress."
        }
    ]
    
    recs = fallback_recs
    if doc_names:
        try:
            ai_recs = await generate_json(prompt)
            if isinstance(ai_recs, list) and len(ai_recs) >= 1:
                recs = []
                for r in ai_recs:
                    recs.append({
                        "icon": r.get("icon", "💡"),
                        "title": r.get("title", "Study Tip"),
                        "text": r.get("text", "Read your materials carefully to retain core concepts.")
                    })
                # Update cache in database
                await cache_col.update_one(
                    {"userId": user_id},
                    {"$set": {"recommendations": recs, "doc_count": len(doc_names)}},
                    upsert=True
                )
        except Exception:
            pass
            
    return {
        "progress": progress_list,
        "recommendations": recs
    }

@router.patch("/update", response_model=UserResponse)
async def update_profile(
    update_data: UserUpdate,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user["_id"]
    users_col = get_collection("users")
    
    update_fields = {}
    if update_data.name:
        update_fields["name"] = update_data.name
        
    if not update_fields:
        return UserResponse.model_validate(current_user)
        
    await users_col.update_one(
        {"_id": user_id},
        {"$set": update_fields}
    )
    
    updated_user = await users_col.find_one({"_id": user_id})
    return UserResponse.model_validate(updated_user)

@router.patch("/change-password")
async def change_password(
    pwd_data: PasswordChange,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user["_id"]
    users_col = get_collection("users")
    
    # 1. Verify current password
    if not verify_password(pwd_data.current_password, current_user["password"]):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
        
    # 2. Hash and save new password
    hashed_pwd = hash_password(pwd_data.new_password)
    await users_col.update_one(
        {"_id": user_id},
        {"$set": {"password": hashed_pwd}}
    )
    
    return {"detail": "Password successfully updated"}

@router.delete("/delete-account")
async def delete_account(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    user_obj_id = current_user["_id"]
    
    # 1. Delete all database objects associated with user
    await get_collection("documents").delete_many({"userId": user_id})
    await get_collection("quizzes").delete_many({"userId": user_id})
    await get_collection("flashcards").delete_many({"userId": user_id})
    await get_collection("study_plans").delete_many({"userId": user_id})
    await get_collection("users").delete_one({"_id": user_obj_id})
    
    # 2. Delete uploads folder
    user_upload_dir = os.path.join(settings.UPLOAD_DIR, user_id)
    if os.path.exists(user_upload_dir):
        try:
            shutil.rmtree(user_upload_dir)
        except Exception:
            pass
            
    return {"detail": "Account and all associated data permanently deleted"}
