from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from bson import ObjectId
from app.database import get_collection
from app.middleware.auth_middleware import get_current_user
from app.services.pdf_service import extract_text
from app.services.gemini_service import generate_text

router = APIRouter(prefix="/summarizer", tags=["Summarizer"])

class SummaryRequest(BaseModel):
    document_id: str
    summary_type: str = Field("short", description="short, detailed, bullet_points, exam_notes")

@router.post("/generate")
async def generate_summary(
    request: SummaryRequest,
    current_user: dict = Depends(get_current_user)
):
    user_id = str(current_user["_id"])
    documents_col = get_collection("documents")
    
    try:
        doc_obj_id = ObjectId(request.document_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid document ID format"
        )
        
    doc = await documents_col.find_one({"_id": doc_obj_id, "userId": user_id})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied"
        )
        
    file_path = doc.get("filePath")
    
    # 1. Extract text using pdf_service
    try:
        extracted_text = extract_text(file_path)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not parse PDF content: {e}"
        )
        
    # 2. Build Gemini prompt based on type
    summary_type = request.summary_type.lower()
    
    if summary_type == "short":
        prompt = f"Summarize the following text in 3-5 concise paragraphs. Focus on the most important concepts only:\n\n{extracted_text}"
    elif summary_type == "detailed":
        prompt = f"Provide a comprehensive, detailed summary of the following text. Include all major topics, subtopics, key arguments, and important details:\n\n{extracted_text}"
    elif summary_type == "bullet_points":
        prompt = f"Extract and summarize the key points from the following text as a well-organized bullet point list. Group related points under clear headings:\n\n{extracted_text}"
    elif summary_type == "exam_notes":
        prompt = f"Create structured exam revision notes from the following text. Include: Key Concepts, Important Definitions, Critical Facts, Potential Exam Topics, and Memory Tips:\n\n{extracted_text}"
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid summary type specified"
        )
        
    # 3. Call Gemini service
    try:
        summary_text = await generate_text(prompt)
    except RuntimeError as re:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(re)
        )
        
    # 4. Optionally cache the last generated summary in DB
    await documents_col.update_one(
        {"_id": doc_obj_id},
        {"$set": {"summary": summary_text}}
    )
    
    return {
        "document_id": request.document_id,
        "summary_type": request.summary_type,
        "summary": summary_text
    }
