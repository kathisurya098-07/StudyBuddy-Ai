from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime
from bson import ObjectId
from app.database import get_collection
from app.middleware.auth_middleware import get_current_user
from app.services.pdf_service import extract_text
from app.services.gemini_service import generate_json
from app.schemas.quiz import (
    QuizGenerateRequest, QuizGenerateResponse, 
    QuizSubmitRequest, QuizSubmitResponse, QuestionResult, RecentQuizResponse
)

router = APIRouter(prefix="/quiz", tags=["Quiz"])

@router.post("/generate", response_model=QuizGenerateResponse)
async def generate_quiz(
    request: QuizGenerateRequest,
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
            detail=f"Could not parse document: {e}"
        )
        
    # Build prompt based on type
    quiz_type = request.quiz_type.lower()
    
    if quiz_type == "mcq":
        prompt = f"""Generate {request.num_questions} multiple choice questions from the following text.
Return ONLY a valid JSON array with this exact structure:
[
  {{
    "question": "Question text here",
    "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
    "correct_answer": "A) Option 1",
    "explanation": "Brief explanation why this is correct"
  }}
]
Text: {extracted_text[:12000]}""" # Limit text size for token limits
    elif quiz_type == "true_false":
        prompt = f"""Generate {request.num_questions} true/false questions from the following text.
Return ONLY a valid JSON array with this exact structure:
[
  {{
    "question": "Question text here",
    "options": ["A) True", "B) False"],
    "correct_answer": "A) True",
    "explanation": "Brief explanation why this is correct"
  }}
]
Text: {extracted_text[:12000]}"""
    elif quiz_type == "short_answer":
        prompt = f"""Generate {request.num_questions} short-answer questions from the following text.
Return ONLY a valid JSON array with this exact structure:
[
  {{
    "question": "Question text here",
    "options": [],
    "correct_answer": "The expected key concept or short answer detail",
    "explanation": "Detailed explanation of what the answer should contain"
  }}
]
Text: {extracted_text[:12000]}"""
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid quiz type. Must be 'mcq', 'true_false', or 'short_answer'"
        )
        
    try:
        raw_questions = await generate_json(prompt)
        if not isinstance(raw_questions, list):
            raise ValueError("Expected a list of questions")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI quiz generation failed: {e}"
        )
        
    # Standardize questions and inject sequential IDs
    questions = []
    for idx, q in enumerate(raw_questions):
        questions.append({
            "id": idx + 1,
            "question": q.get("question", "Empty Question"),
            "type": quiz_type,
            "options": q.get("options", []),
            "correct_answer": q.get("correct_answer", ""),
            "explanation": q.get("explanation", "")
        })
        
    # Store quiz in DB
    quiz_record = {
        "userId": user_id,
        "documentId": request.document_id,
        "quizType": quiz_type,
        "questions": questions,
        "score": None,
        "completedAt": None,
        "createdAt": datetime.utcnow()
    }
    
    quizzes_col = get_collection("quizzes")
    result = await quizzes_col.insert_one(quiz_record)
    quiz_record["_id"] = result.inserted_id
    
    return QuizGenerateResponse.model_validate(quiz_record)

@router.post("/submit", response_model=QuizSubmitResponse)
async def submit_quiz(
    request: QuizSubmitRequest,
    current_user: dict = Depends(get_current_user)
):
    user_id = str(current_user["_id"])
    quizzes_col = get_collection("quizzes")
    
    try:
        quiz_obj_id = ObjectId(request.quiz_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid quiz ID format"
        )
        
    quiz = await quizzes_col.find_one({"_id": quiz_obj_id, "userId": user_id})
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found or unauthorized access"
        )
        
    questions = {q["id"]: q for q in quiz["questions"]}
    results = []
    correct_count = 0
    
    for ans in request.answers:
        q_id = ans.question_id
        if q_id not in questions:
            continue
            
        question = questions[q_id]
        correct_ans = question["correct_answer"]
        user_ans = ans.answer.strip()
        
        # Determine correctness
        is_correct = False
        if question["type"] in ["mcq", "true_false"]:
            # Exact clean case-insensitive match
            # Extracts 'A' or 'True' check if option starts with letters
            is_correct = user_ans.lower() == correct_ans.lower()
        else:
            # Short answer: simple keyword/overlap matching since it's an MVP
            # Check if any main keywords from correct answer exist in user's response
            clean_correct = set(correct_ans.lower().split())
            clean_user = set(user_ans.lower().split())
            overlap = clean_correct.intersection(clean_user)
            # If there's some semantic overlap or if the user's response is a substring
            is_correct = len(overlap) >= 1 or correct_ans.lower() in user_ans.lower()
            
        if is_correct:
            correct_count += 1
            
        results.append(QuestionResult(
            question_id=q_id,
            correct=is_correct,
            correct_answer=correct_ans,
            user_answer=user_ans,
            explanation=question["explanation"]
        ))
        
    # Calculate score & percentage
    total_questions = len(questions)
    percentage = (correct_count / total_questions * 100) if total_questions > 0 else 0.0
    
    # Save completion state
    await quizzes_col.update_one(
        {"_id": quiz_obj_id},
        {"$set": {
            "score": correct_count,
            "completedAt": datetime.utcnow()
        }}
    )
    
    return QuizSubmitResponse(
        score=correct_count,
        percentage=round(percentage, 2),
        results=results
    )

@router.get("/recent", response_model=list[RecentQuizResponse])
async def get_recent_quizzes(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    quizzes_col = get_collection("quizzes")
    cursor = quizzes_col.find({"userId": user_id, "score": {"$ne": None}}).sort("completedAt", -1)
    quizzes = await cursor.to_list(length=3)
    return [RecentQuizResponse.model_validate(q) for q in quizzes]
