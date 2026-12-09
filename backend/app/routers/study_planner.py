from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime
from bson import ObjectId
from app.database import get_collection
from app.middleware.auth_middleware import get_current_user
from app.services.gemini_service import generate_json
from app.schemas.study_plan import StudyPlanGenerateRequest, StudyPlanResponse, StudyPlanListResponse

router = APIRouter(prefix="/planner", tags=["Planner"])

@router.post("/generate", response_model=StudyPlanResponse)
async def generate_study_plan(
    request: StudyPlanGenerateRequest,
    current_user: dict = Depends(get_current_user)
):
    user_id = str(current_user["_id"])
    
    prompt = f"""Generate a customized study plan for these subjects: {', '.join(request.subjects)}.
The target exam date is: {request.exam_date}.
The student has {request.daily_hours} study hours available per day.
Priority topics specified by the student: {request.priority_topics}.

Return ONLY a valid JSON object matching this structure:
{{
  "weekly_schedule": {{
    "Monday": [
      {{"time": "09:00 AM", "subject": "SubjectName", "task": "Task description here", "duration_mins": 60}}
    ],
    "Tuesday": [],
    "Wednesday": [],
    "Thursday": [],
    "Friday": [],
    "Saturday": [],
    "Sunday": []
  }},
  "priority_topics": ["List key priority areas split from topics input"],
  "revision_strategy": "A brief overview strategy for study revision and mock exams"
}}"""

    try:
        raw_plan = await generate_json(prompt)
        # Validate keys exist
        if "weekly_schedule" not in raw_plan:
            raw_plan["weekly_schedule"] = {}
        if "priority_topics" not in raw_plan:
            raw_plan["priority_topics"] = []
        if "revision_strategy" not in raw_plan:
            raw_plan["revision_strategy"] = "Consistent daily study with weekly mock quizzes."
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI Study Plan generation failed: {e}"
        )
        
    # Store plan in DB
    plan_record = {
        "userId": user_id,
        "subjects": request.subjects,
        "examDate": request.exam_date,
        "dailyHours": request.daily_hours,
        "plan": raw_plan,
        "createdAt": datetime.utcnow()
    }
    
    plans_col = get_collection("study_plans")
    result = await plans_col.insert_one(plan_record)
    
    # Return formatted schema
    # Structuring response dict matching StudyPlanResponse
    response_data = {
        "_id": result.inserted_id,
        "weekly_schedule": raw_plan.get("weekly_schedule", {}),
        "priority_topics": raw_plan.get("priority_topics", []),
        "revision_strategy": raw_plan.get("revision_strategy", "")
    }
    
    return StudyPlanResponse.model_validate(response_data)

@router.get("/recent", response_model=StudyPlanResponse)
async def get_recent_study_plan(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    plans_col = get_collection("study_plans")
    
    recent_plan = await plans_col.find_one({"userId": user_id}, sort=[("createdAt", -1)])
    if not recent_plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No study plan found for current user"
        )
        
    plan_dict = recent_plan["plan"]
    response_data = {
        "_id": recent_plan["_id"],
        "weekly_schedule": plan_dict.get("weekly_schedule", {}),
        "priority_topics": plan_dict.get("priority_topics", []),
        "revision_strategy": plan_dict.get("revision_strategy", "")
    }
    return StudyPlanResponse.model_validate(response_data)

@router.get("/list", response_model=list[StudyPlanListResponse])
async def list_study_plans(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    plans_col = get_collection("study_plans")
    cursor = plans_col.find({"userId": user_id}).sort("createdAt", -1)
    plans = await cursor.to_list(length=100)
    return [StudyPlanListResponse.model_validate(p) for p in plans]
