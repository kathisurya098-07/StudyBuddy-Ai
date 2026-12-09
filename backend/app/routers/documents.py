import os
import uuid
import shutil
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.responses import FileResponse
from bson import ObjectId
from app.config import settings
from app.database import get_collection
from app.middleware.auth_middleware import get_current_user
from app.schemas.document import DocumentRename, DocumentResponse

router = APIRouter(prefix="/documents", tags=["Documents"])

def serialize_doc(doc: dict) -> dict:
    """Convert MongoDB doc to frontend-friendly format with 'id' field."""
    doc["id"] = str(doc["_id"])
    doc["_id"] = str(doc["_id"])
    doc["userId"] = str(doc.get("userId", ""))
    return doc

def get_user_upload_dir(user_id: str) -> str:
    """Returns and ensures creation of user-specific upload directory."""
    path = os.path.join(settings.UPLOAD_DIR, str(user_id))
    os.makedirs(path, exist_ok=True)
    return path

@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    user_id = str(current_user["_id"])
    
    # 1. Validate file extension
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF files are supported"
        )
        
    # 2. Check file size (Read chunks to verify, then save to avoid loading entire file in memory)
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    
    user_dir = get_user_upload_dir(user_id)
    unique_filename = f"{uuid.uuid4().hex}.pdf"
    file_path = os.path.join(user_dir, unique_filename)
    
    total_bytes = 0
    try:
        with open(file_path, "wb") as buffer:
            while True:
                chunk = await file.read(1024 * 1024)  # 1MB chunk
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > max_bytes:
                    buffer.close()
                    os.remove(file_path)
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail=f"File exceeds maximum size of {settings.MAX_FILE_SIZE_MB}MB"
                    )
                buffer.write(chunk)
    except HTTPException:
        raise
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error saving file: {e}"
        )
        
    # 3. Create document record in database
    documents_col = get_collection("documents")
    doc_record = {
        "userId": user_id,
        "filename": file.filename,
        "originalName": file.filename,
        "filePath": file_path,
        "fileSize": total_bytes,
        "uploadDate": datetime.utcnow(),
        "summary": None
    }
    
    result = await documents_col.insert_one(doc_record)
    doc_record["_id"] = result.inserted_id
    
    return serialize_doc(doc_record)

@router.get("", response_model=None)
async def list_documents(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    documents_col = get_collection("documents")
    cursor = documents_col.find({"userId": user_id}).sort("uploadDate", -1)
    documents = await cursor.to_list(length=100)
    return [serialize_doc(doc) for doc in documents]

@router.delete("/{document_id}", status_code=status.HTTP_200_OK)
async def delete_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    user_id = str(current_user["_id"])
    documents_col = get_collection("documents")
    
    try:
        doc_obj_id = ObjectId(document_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid document ID format"
        )
        
    doc = await documents_col.find_one({"_id": doc_obj_id, "userId": user_id})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or unauthorized access"
        )
        
    # Delete from local filesystem
    file_path = doc.get("filePath")
    if file_path and os.path.exists(file_path):
        try:
            os.remove(file_path)
        except Exception as e:
            # Log issue but proceed to remove record from DB
            pass
            
    # Delete from MongoDB
    await documents_col.delete_one({"_id": doc_obj_id})
    
    # Also clean up any associated quizzes, flashcards, or study plans if needed
    await get_collection("quizzes").delete_many({"documentId": document_id})
    await get_collection("flashcards").delete_many({"documentId": document_id})
    
    return {"detail": "Document successfully deleted"}

@router.patch("/{document_id}/rename", response_model=DocumentResponse)
async def rename_document(
    document_id: str,
    rename_data: DocumentRename,
    current_user: dict = Depends(get_current_user)
):
    user_id = str(current_user["_id"])
    documents_col = get_collection("documents")
    
    try:
        doc_obj_id = ObjectId(document_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid document ID format"
        )
        
    doc = await documents_col.find_one({"_id": doc_obj_id, "userId": user_id})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or unauthorized access"
        )
        
    # Rename display name (append extension if missing)
    new_name = rename_data.new_name
    if not new_name.lower().endswith(".pdf"):
        new_name += ".pdf"
        
    await documents_col.update_one(
        {"_id": doc_obj_id},
        {"$set": {"filename": new_name}}
    )
    
    doc["filename"] = new_name
    return DocumentResponse.model_validate(doc)
