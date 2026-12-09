from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime
from bson import ObjectId
from app.database import get_collection
from app.schemas.user import UserRegister, UserLogin, UserResponse
from app.services.auth_service import hash_password, verify_password, create_access_token
from app.middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister):
    users_col = get_collection("users")
    
    # Check if user already exists
    existing_user = await users_col.find_one({"email": user_data.email.lower()})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already registered"
        )
        
    hashed_pwd = hash_password(user_data.password)
    
    user_doc = {
        "name": user_data.name,
        "email": user_data.email.lower(),
        "password": hashed_pwd,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = await users_col.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    
    token = create_access_token(user_doc["_id"])
    
    return {
        "token": token,
        "user": UserResponse.model_validate(user_doc)
    }

@router.post("/login")
async def login(credentials: UserLogin):
    users_col = get_collection("users")
    
    user = await users_col.find_one({"email": credentials.email.lower()})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
        
    token = create_access_token(user["_id"])
    
    return {
    "token": token,
    "user": {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"]
    }
}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)
