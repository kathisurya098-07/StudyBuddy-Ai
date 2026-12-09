from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime
from bson import ObjectId
from app.database import get_collection
from app.middleware.auth_middleware import get_current_user
from app.services.pdf_service import extract_text
from app.services.gemini_service import generate_json
from app.schemas.flashcard import FlashcardGenerateRequest, FlashcardGenerateResponse, FlashcardSetResponse

router = APIRouter(prefix="/flashcards", tags=["Flashcards"])

@router.post("/generate", response_model=FlashcardGenerateResponse)
async def generate_flashcards(
    request: FlashcardGenerateRequest,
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
    
    # Extract text from document
    try:
        extracted_text = extract_text(file_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not parse document text: {e}"
        )
        
    prompt = f"""Create 20 flashcards from the following study material.
Return ONLY a valid JSON array:
[
  {{
    "front": "Question or concept",
    "back": "Answer or explanation"
  }}
]
Text: {extracted_text[:12000]}""" # Limit text size for token limits

    try:
        raw_flashcards = await generate_json(prompt)
        if not isinstance(raw_flashcards, list):
            raise ValueError("Expected a list of flashcards")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI flashcard generation failed: {e}"
        )
        
    # Standardize and add incremental ID
    flashcards_list = []
    for idx, f in enumerate(raw_flashcards):
        flashcards_list.append({
            "id": idx + 1,
            "front": f.get("front", "Empty Front"),
            "back": f.get("back", "Empty Back")
        })
        
    # Store set in DB
    flashcard_record = {
        "userId": user_id,
        "documentId": request.document_id,
        "flashcards": flashcards_list,
        "createdAt": datetime.utcnow()
    }
    
    flashcards_col = get_collection("flashcards")
    result = await flashcards_col.insert_one(flashcard_record)
    flashcard_record["_id"] = result.inserted_id
    
    return FlashcardGenerateResponse.model_validate(flashcard_record)

@router.get("/document/{document_id}", response_model=FlashcardSetResponse)
async def get_flashcard_set_by_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    user_id = str(current_user["_id"])
    flashcards_col = get_collection("flashcards")
    
    set_record = await flashcards_col.find_one({"documentId": document_id, "userId": user_id})
    if not set_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No flashcard set found for this document"
        )
        
    return FlashcardSetResponse.model_validate(set_record)
