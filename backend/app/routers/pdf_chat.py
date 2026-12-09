from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import List, Optional
from bson import ObjectId
from app.database import get_collection
from app.middleware.auth_middleware import get_current_user
from app.services.pdf_service import extract_text
from app.services.rag_service import answer_query_with_context

router = APIRouter(prefix="/chat", tags=["PDF Chat"])

class ChatMessageSchema(BaseModel):
    role: str = Field(..., description="user or assistant")
    content: str

class ChatMessageRequest(BaseModel):
    document_id: str
    message: str
    conversation_history: List[ChatMessageSchema]

class ChatResponse(BaseModel):
    reply: str
    sources: List[str]

@router.post("/message", response_model=ChatResponse)
async def chat_message(
    request: ChatMessageRequest,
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
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not parse document: {e}"
        )
        
    # 2. Format conversation history as list of dicts for rag_service
    history = [msg.model_dump() for msg in request.conversation_history]
    
    # 3. Answer using rag_service
    try:
        response = await answer_query_with_context(extracted_text, request.message, history)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI Q&A interaction failed: {e}"
        )
        
    return ChatResponse(
        reply=response["reply"],
        sources=response["sources"]
    )

@router.delete("/clear/{session_id}")
async def clear_chat_session(
    session_id: str,
    current_user: dict = Depends(get_current_user)
):
    # For local storage based session management, we can return success immediately.
    # If using DB sessions, we would delete associated chat session documents.
    return {"detail": f"Chat session {session_id} successfully cleared"}
