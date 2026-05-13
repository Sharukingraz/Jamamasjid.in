from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Request, Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Emergent Auth URL
EMERGENT_AUTH_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"

security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class AdminLogin(BaseModel):
    username: str
    password: str

class AdminUser(BaseModel):
    model_config = ConfigDict(extra="ignore")
    username: str
    password_hash: str

class Token(BaseModel):
    access_token: str
    token_type: str

class PrayerTime(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    fajr: str
    dhuhr: str
    asr: str
    maghrib: str
    isha: str
    location: str
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PrayerTimeUpdate(BaseModel):
    fajr: str
    dhuhr: str
    asr: str
    maghrib: str
    isha: str
    location: str

class SliderItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    image_url: str
    title: Optional[str] = None
    message: Optional[str] = None
    order: int = 0
    active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SliderItemCreate(BaseModel):
    image_url: str
    title: Optional[str] = None
    message: Optional[str] = None
    order: int = 0
    active: bool = True

class SliderItemUpdate(BaseModel):
    image_url: Optional[str] = None
    title: Optional[str] = None
    message: Optional[str] = None
    order: Optional[int] = None
    active: Optional[bool] = None

class GalleryImage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    image_url: str
    title: Optional[str] = None
    description: Optional[str] = None
    uploaded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GalleryImageCreate(BaseModel):
    image_url: str
    title: Optional[str] = None
    description: Optional[str] = None

# Committee Member Models
class CommitteeMember(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    experience: str
    rank: int  # 1 to 21
    published: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CommitteeMemberCreate(BaseModel):
    name: str
    phone: str
    experience: str
    rank: int
    published: bool = True

class CommitteeMemberUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    experience: Optional[str] = None
    rank: Optional[int] = None
    published: Optional[bool] = None

# Imam Model
class Imam(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    photo_url: str
    contact_number: str
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ImamUpdate(BaseModel):
    name: str
    photo_url: str
    contact_number: str

# Urgent Message Model
class UrgentMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    message: str
    active: bool = True
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UrgentMessageUpdate(BaseModel):
    message: str
    active: bool = True

# UPI Settings Model
class UPISettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    upi_id: str
    merchant_name: str = "Khorad Masjid Website"
    qr_code_image: Optional[str] = None  # Base64 or URL of QR code image
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UPISettingsUpdate(BaseModel):
    upi_id: str
    merchant_name: str = "Khorad Masjid Website"
    qr_code_image: Optional[str] = None  # Base64 or URL of QR code image

# Donation Models
class Donation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    address: str
    amount: str
    utr_number: str
    source: str = "website_maintenance"  # website_maintenance or imdaad
    status: str = "pending"  # pending, accepted, rejected
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DonationCreate(BaseModel):
    name: str
    phone: str
    address: str
    amount: str
    utr_number: str
    source: str = "website_maintenance"

class DonationStatusUpdate(BaseModel):
    status: str  # pending, accepted, rejected

# Donation Analytics Models (for pie chart)
class DonationAnalytics(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    month: int  # 1-12
    year: int  # 2025+
    total_donation_received: float = 0
    masjid_expense: float = 0
    masjid_maintenance: float = 0
    sadaqah: float = 0
    zakat_fund: float = 0
    event_expense: float = 0
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DonationAnalyticsCreate(BaseModel):
    month: int
    year: int
    total_donation_received: float = 0
    masjid_expense: float = 0
    masjid_maintenance: float = 0
    sadaqah: float = 0
    zakat_fund: float = 0
    event_expense: float = 0

# Google Auth User Models
class GoogleUser(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str = Field(default_factory=lambda: f"user_{uuid.uuid4().hex[:12]}")
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Email Subscription Model
class EmailSubscription(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    subscribed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    active: bool = True

class SubscribeRequest(BaseModel):
    email: str

# Daily Motivation Quote Model
class DailyQuote(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    quote_english: str
    quote_urdu: str = ""
    source: str = "Islamic Reminder"
    active: bool = True
    order: int = 1
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DailyQuoteCreate(BaseModel):
    quote_english: str
    quote_urdu: str = ""
    source: str = "Islamic Reminder"
    active: bool = True
    order: int = 1

# Visitor Counter Model
class VisitorCount(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "visitor_counter"
    total_visits: int = 0
    last_updated: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Fatwa Question Model
class FatwaQuestion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str = ""
    question: str
    category: str = "other"  # prayer, fasting, marriage, business, purification, other
    status: str = "pending"  # pending, answered
    answer: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FatwaQuestionCreate(BaseModel):
    name: str
    email: str = ""
    question: str
    category: str = "other"

class FatwaQuestionUpdate(BaseModel):
    status: str  # pending, answered
    answer: str = ""

# Salah Challenge Models
class SalahProgress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_email: str
    user_name: str
    day: int
    date: str
    fajr: bool = False
    dhuhr: bool = False
    asr: bool = False
    maghrib: bool = False
    isha: bool = False
    quran: bool = False
    taraweeh: bool = False
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SalahProgressUpdate(BaseModel):
    day: int
    fajr: Optional[bool] = None
    dhuhr: Optional[bool] = None
    asr: Optional[bool] = None
    maghrib: Optional[bool] = None
    isha: Optional[bool] = None
    quran: Optional[bool] = None
    taraweeh: Optional[bool] = None

class RamzanChallenge(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    day: int
    date: str
    challenges: List[str] = ["5 Times Prayer", "Quran Recitation", "Taraweeh"]

class UserProgress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    day: int
    completed_challenges: List[str] = []
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserProgressUpdate(BaseModel):
    user_id: str
    day: int
    completed_challenges: List[str]

class Registration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    place: str
    aadhaar: Optional[str] = None
    commitment: bool
    status: str = "pending"  # pending, accepted, rejected
    registered_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RegistrationCreate(BaseModel):
    name: str
    phone: str
    place: str
    aadhaar: Optional[str] = None
    commitment: bool

class RegistrationStatusUpdate(BaseModel):
    status: str  # pending, accepted, rejected

class RegistrationSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    list_public: bool = False

# Helper functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

# Initialize default admin
async def init_default_admin():
    admin_exists = await db.admins.find_one({"username": "admin"})
    if not admin_exists:
        password_hash = bcrypt.hashpw("admin123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        await db.admins.insert_one({
            "username": "admin",
            "password_hash": password_hash
        })
        logging.info("Default admin created: username=admin, password=admin123")

# Initialize default prayer times
async def init_prayer_times():
    prayer_exists = await db.prayer_times.find_one({})
    if not prayer_exists:
        default_prayer = PrayerTime(
            fajr="05:30",
            dhuhr="12:30",
            asr="16:00",
            maghrib="18:15",
            isha="19:30",
            location="Khorad Mahagama Godda, Jharkhand"
        )
        doc = default_prayer.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.prayer_times.insert_one(doc)
        logging.info("Default prayer times initialized")

# Routes
@api_router.post("/admin/login", response_model=Token)
async def admin_login(credentials: AdminLogin):
    admin = await db.admins.find_one({"username": credentials.username})
    if not admin:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    if not bcrypt.checkpw(credentials.password.encode('utf-8'), admin['password_hash'].encode('utf-8')):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": credentials.username})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/prayer-times", response_model=PrayerTime)
async def get_prayer_times():
    prayer_times = await db.prayer_times.find_one({}, {"_id": 0})
    if not prayer_times:
        raise HTTPException(status_code=404, detail="Prayer times not found")
    
    if isinstance(prayer_times.get('updated_at'), str):
        prayer_times['updated_at'] = datetime.fromisoformat(prayer_times['updated_at'])
    
    return prayer_times

@api_router.post("/prayer-times", response_model=PrayerTime)
async def update_prayer_times(prayer_update: PrayerTimeUpdate, username: str = Depends(verify_token)):
    prayer_time = PrayerTime(**prayer_update.model_dump())
    doc = prayer_time.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.prayer_times.delete_many({})
    await db.prayer_times.insert_one(doc)
    
    return prayer_time

@api_router.get("/slider", response_model=List[SliderItem])
async def get_slider_items():
    items = await db.slider.find({"active": True}, {"_id": 0}).sort("order", 1).to_list(100)
    
    for item in items:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return items

@api_router.post("/slider", response_model=SliderItem)
async def create_slider_item(item: SliderItemCreate, username: str = Depends(verify_token)):
    slider_item = SliderItem(**item.model_dump())
    doc = slider_item.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.slider.insert_one(doc)
    return slider_item

@api_router.put("/slider/{item_id}", response_model=SliderItem)
async def update_slider_item(item_id: str, item_update: SliderItemUpdate, username: str = Depends(verify_token)):
    existing_item = await db.slider.find_one({"id": item_id}, {"_id": 0})
    if not existing_item:
        raise HTTPException(status_code=404, detail="Slider item not found")
    
    update_data = {k: v for k, v in item_update.model_dump().items() if v is not None}
    if update_data:
        await db.slider.update_one({"id": item_id}, {"$set": update_data})
    
    updated_item = await db.slider.find_one({"id": item_id}, {"_id": 0})
    if isinstance(updated_item.get('created_at'), str):
        updated_item['created_at'] = datetime.fromisoformat(updated_item['created_at'])
    
    return updated_item

@api_router.delete("/slider/{item_id}")
async def delete_slider_item(item_id: str, username: str = Depends(verify_token)):
    result = await db.slider.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Slider item not found")
    return {"message": "Slider item deleted successfully"}

@api_router.get("/ramzan-challenge", response_model=List[RamzanChallenge])
async def get_ramzan_challenges():
    challenges = await db.ramzan_challenges.find({}, {"_id": 0}).to_list(30)
    
    if not challenges:
        # Initialize 30 days of Ramzan
        challenges = []
        for day in range(1, 31):
            challenge = RamzanChallenge(day=day, date=f"Day {day}")
            doc = challenge.model_dump()
            await db.ramzan_challenges.insert_one(doc)
            challenges.append(challenge.model_dump())
    
    return challenges

@api_router.get("/ramzan-progress/{user_id}", response_model=List[UserProgress])
async def get_user_progress(user_id: str):
    progress = await db.user_progress.find({"user_id": user_id}, {"_id": 0}).to_list(30)
    
    for item in progress:
        if isinstance(item.get('updated_at'), str):
            item['updated_at'] = datetime.fromisoformat(item['updated_at'])
    
    return progress

@api_router.post("/ramzan-progress", response_model=UserProgress)
async def update_user_progress(progress_update: UserProgressUpdate):
    existing = await db.user_progress.find_one({
        "user_id": progress_update.user_id,
        "day": progress_update.day
    }, {"_id": 0})
    
    if existing:
        await db.user_progress.update_one(
            {"user_id": progress_update.user_id, "day": progress_update.day},
            {"$set": {
                "completed_challenges": progress_update.completed_challenges,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        updated = await db.user_progress.find_one({
            "user_id": progress_update.user_id,
            "day": progress_update.day
        }, {"_id": 0})
        if isinstance(updated.get('updated_at'), str):
            updated['updated_at'] = datetime.fromisoformat(updated['updated_at'])
        return updated
    else:
        user_progress = UserProgress(**progress_update.model_dump())
        doc = user_progress.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.user_progress.insert_one(doc)
        return user_progress

# Registration endpoints
@api_router.post("/registrations", response_model=Registration)
async def create_registration(registration: RegistrationCreate):
    reg = Registration(**registration.model_dump())
    doc = reg.model_dump()
    doc['registered_at'] = doc['registered_at'].isoformat()
    await db.registrations.insert_one(doc)
    return reg

@api_router.get("/registrations", response_model=List[Registration])
async def get_registrations(username: str = Depends(verify_token)):
    registrations = await db.registrations.find({}, {"_id": 0}).sort("registered_at", -1).to_list(1000)
    
    for item in registrations:
        if isinstance(item.get('registered_at'), str):
            item['registered_at'] = datetime.fromisoformat(item['registered_at'])
    
    return registrations

@api_router.get("/registrations/public", response_model=List[Registration])
async def get_public_registrations():
    settings = await db.registration_settings.find_one({}, {"_id": 0})
    if not settings or not settings.get('list_public', False):
        raise HTTPException(status_code=403, detail="Registration list is private")
    
    registrations = await db.registrations.find({}, {"_id": 0, "phone": 0, "aadhaar": 0}).sort("registered_at", -1).to_list(1000)
    
    for item in registrations:
        if isinstance(item.get('registered_at'), str):
            item['registered_at'] = datetime.fromisoformat(item['registered_at'])
    
    return registrations

@api_router.get("/registration-settings")
async def get_registration_settings(username: str = Depends(verify_token)):
    settings = await db.registration_settings.find_one({}, {"_id": 0})
    if not settings:
        return {"list_public": False}
    return settings

@api_router.post("/registration-settings")
async def update_registration_settings(settings: RegistrationSettings, username: str = Depends(verify_token)):
    await db.registration_settings.delete_many({})
    doc = settings.model_dump()
    await db.registration_settings.insert_one(doc)
    return {"message": "Settings updated successfully"}

@api_router.put("/registrations/{registration_id}/status")
async def update_registration_status(registration_id: str, status_update: RegistrationStatusUpdate, username: str = Depends(verify_token)):
    if status_update.status not in ["pending", "accepted", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.registrations.update_one(
        {"id": registration_id},
        {"$set": {"status": status_update.status}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Registration not found")
    
    return {"message": "Status updated successfully"}

# Gallery endpoints
@api_router.get("/gallery", response_model=List[GalleryImage])
async def get_gallery_images():
    images = await db.gallery.find({}, {"_id": 0}).sort("uploaded_at", -1).to_list(1000)
    
    for item in images:
        if isinstance(item.get('uploaded_at'), str):
            item['uploaded_at'] = datetime.fromisoformat(item['uploaded_at'])
    
    return images

@api_router.post("/gallery", response_model=GalleryImage)
async def add_gallery_image(image: GalleryImageCreate, username: str = Depends(verify_token)):
    gallery_image = GalleryImage(**image.model_dump())
    doc = gallery_image.model_dump()
    doc['uploaded_at'] = doc['uploaded_at'].isoformat()
    await db.gallery.insert_one(doc)
    return gallery_image

@api_router.delete("/gallery/{image_id}")
async def delete_gallery_image(image_id: str, username: str = Depends(verify_token)):
    result = await db.gallery.delete_one({"id": image_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Image not found")
    return {"message": "Image deleted successfully"}

# Committee Member endpoints
@api_router.get("/committee", response_model=List[CommitteeMember])
async def get_committee_members(include_unpublished: bool = False):
    query = {} if include_unpublished else {"published": True}
    members = await db.committee.find(query, {"_id": 0}).sort("rank", 1).to_list(21)
    
    for member in members:
        if isinstance(member.get('created_at'), str):
            member['created_at'] = datetime.fromisoformat(member['created_at'])
    
    return members

@api_router.get("/committee/all", response_model=List[CommitteeMember])
async def get_all_committee_members(username: str = Depends(verify_token)):
    members = await db.committee.find({}, {"_id": 0}).sort("rank", 1).to_list(21)
    
    for member in members:
        if isinstance(member.get('created_at'), str):
            member['created_at'] = datetime.fromisoformat(member['created_at'])
    
    return members

@api_router.post("/committee", response_model=CommitteeMember)
async def add_committee_member(member: CommitteeMemberCreate, username: str = Depends(verify_token)):
    # Check if rank is valid (1-21)
    if member.rank < 1 or member.rank > 21:
        raise HTTPException(status_code=400, detail="Rank must be between 1 and 21")
    
    # Check if rank already exists
    existing = await db.committee.find_one({"rank": member.rank})
    if existing:
        raise HTTPException(status_code=400, detail=f"Rank {member.rank} already assigned to another member")
    
    committee_member = CommitteeMember(**member.model_dump())
    doc = committee_member.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.committee.insert_one(doc)
    return committee_member

@api_router.put("/committee/{member_id}", response_model=CommitteeMember)
async def update_committee_member(member_id: str, member_update: CommitteeMemberUpdate, username: str = Depends(verify_token)):
    existing = await db.committee.find_one({"id": member_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Committee member not found")
    
    update_data = {k: v for k, v in member_update.model_dump().items() if v is not None}
    
    # If updating rank, check if it's valid and available
    if 'rank' in update_data:
        if update_data['rank'] < 1 or update_data['rank'] > 21:
            raise HTTPException(status_code=400, detail="Rank must be between 1 and 21")
        rank_taken = await db.committee.find_one({"rank": update_data['rank'], "id": {"$ne": member_id}})
        if rank_taken:
            raise HTTPException(status_code=400, detail=f"Rank {update_data['rank']} already assigned to another member")
    
    if update_data:
        await db.committee.update_one({"id": member_id}, {"$set": update_data})
    
    updated = await db.committee.find_one({"id": member_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    
    return updated

@api_router.delete("/committee/{member_id}")
async def delete_committee_member(member_id: str, username: str = Depends(verify_token)):
    result = await db.committee.delete_one({"id": member_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Committee member not found")
    return {"message": "Committee member deleted successfully"}

# Imam endpoints
@api_router.get("/imam")
async def get_imam():
    imam = await db.imam.find_one({}, {"_id": 0})
    if not imam:
        return None
    
    if isinstance(imam.get('updated_at'), str):
        imam['updated_at'] = datetime.fromisoformat(imam['updated_at'])
    
    return imam

@api_router.post("/imam", response_model=Imam)
async def update_imam(imam_data: ImamUpdate, username: str = Depends(verify_token)):
    # Delete existing imam data and replace with new
    await db.imam.delete_many({})
    
    imam = Imam(**imam_data.model_dump())
    doc = imam.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.imam.insert_one(doc)
    return imam

# Urgent Message endpoints
@api_router.get("/urgent-message")
async def get_urgent_message():
    message = await db.urgent_message.find_one({"active": True}, {"_id": 0})
    return message

@api_router.get("/urgent-message/admin")
async def get_urgent_message_admin(username: str = Depends(verify_token)):
    message = await db.urgent_message.find_one({}, {"_id": 0})
    return message

@api_router.post("/urgent-message")
async def update_urgent_message(message_data: UrgentMessageUpdate, username: str = Depends(verify_token)):
    # Delete existing and replace with new
    await db.urgent_message.delete_many({})
    
    urgent_msg = UrgentMessage(**message_data.model_dump())
    doc = urgent_msg.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.urgent_message.insert_one(doc)
    return urgent_msg

# UPI Settings endpoints
@api_router.get("/upi-settings")
async def get_upi_settings():
    settings = await db.upi_settings.find_one({}, {"_id": 0})
    if not settings:
        # Return default settings if none exist
        return {"upi_id": "", "merchant_name": "Khorad Masjid Website"}
    return settings

@api_router.post("/upi-settings")
async def update_upi_settings(settings_data: UPISettingsUpdate, username: str = Depends(verify_token)):
    # Delete existing and replace with new
    await db.upi_settings.delete_many({})
    
    settings = UPISettings(**settings_data.model_dump())
    doc = settings.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.upi_settings.insert_one(doc)
    return settings

# Google Auth helper function to get current user from cookie or header
async def get_current_user(request: Request) -> Optional[GoogleUser]:
    # Try to get session token from cookie first
    session_token = request.cookies.get("session_token")
    
    # Fallback to Authorization header
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        return None
    
    # Find session in database
    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session:
        return None
    
    # Check expiry
    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    # Get user
    user = await db.google_users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        return None
    
    return GoogleUser(**user)

# Google Auth endpoints
@api_router.post("/auth/session")
async def process_session(request: Request, response: Response):
    """Exchange session_id for session_token"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth to get user data
    async with httpx.AsyncClient() as client:
        auth_response = await client.get(
            EMERGENT_AUTH_URL,
            headers={"X-Session-ID": session_id}
        )
        
        if auth_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        auth_data = auth_response.json()
    
    email = auth_data.get("email")
    name = auth_data.get("name")
    picture = auth_data.get("picture")
    session_token = auth_data.get("session_token")
    
    # Check if user exists
    existing_user = await db.google_users.find_one({"email": email}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user data
        await db.google_users.update_one(
            {"email": email},
            {"$set": {"name": name, "picture": picture}}
        )
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        new_user = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.google_users.insert_one(new_user)
    
    # Store session
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Delete old sessions for this user
    await db.user_sessions.delete_many({"user_id": user_id})
    await db.user_sessions.insert_one(session_doc)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60  # 7 days
    )
    
    user = await db.google_users.find_one({"user_id": user_id}, {"_id": 0})
    return user

@api_router.get("/auth/me")
async def get_me(request: Request):
    """Get current authenticated user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user.model_dump()

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/", secure=True, samesite="none")
    return {"message": "Logged out successfully"}

# Salah Progress endpoints
@api_router.get("/salah-progress")
async def get_salah_progress(request: Request):
    """Get salah progress for current user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    progress = await db.salah_progress.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("day", 1).to_list(30)
    
    return progress

@api_router.post("/salah-progress")
async def update_salah_progress(progress_update: SalahProgressUpdate, request: Request):
    """Update salah progress for current user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Check if entry exists for this day
    existing = await db.salah_progress.find_one(
        {"user_id": user.user_id, "day": progress_update.day},
        {"_id": 0}
    )
    
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    
    if existing:
        # Update existing entry
        update_data = {k: v for k, v in progress_update.model_dump().items() if v is not None and k != "day"}
        update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
        
        await db.salah_progress.update_one(
            {"user_id": user.user_id, "day": progress_update.day},
            {"$set": update_data}
        )
    else:
        # Create new entry
        new_progress = {
            "id": str(uuid.uuid4()),
            "user_id": user.user_id,
            "user_email": user.email,
            "user_name": user.name,
            "day": progress_update.day,
            "date": today,
            "fajr": progress_update.fajr or False,
            "dhuhr": progress_update.dhuhr or False,
            "asr": progress_update.asr or False,
            "maghrib": progress_update.maghrib or False,
            "isha": progress_update.isha or False,
            "quran": progress_update.quran or False,
            "taraweeh": progress_update.taraweeh or False,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.salah_progress.insert_one(new_progress)
    
    updated = await db.salah_progress.find_one(
        {"user_id": user.user_id, "day": progress_update.day},
        {"_id": 0}
    )
    return updated

# Donation endpoints
@api_router.post("/donations", response_model=Donation)
async def create_donation(donation: DonationCreate):
    """Submit a new donation record"""
    new_donation = Donation(**donation.model_dump())
    doc = new_donation.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.donations.insert_one(doc)
    return new_donation

@api_router.get("/admin/donations")
async def get_all_donations(username: str = Depends(verify_token)):
    """Admin: Get all donation records"""
    donations = await db.donations.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for item in donations:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return donations

@api_router.put("/admin/donations/{donation_id}/status")
async def update_donation_status(donation_id: str, status_update: DonationStatusUpdate, username: str = Depends(verify_token)):
    """Admin: Update donation status (pending, accepted, rejected)"""
    if status_update.status not in ["pending", "accepted", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status. Must be 'pending', 'accepted', or 'rejected'")
    
    result = await db.donations.update_one(
        {"id": donation_id},
        {"$set": {"status": status_update.status}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Donation not found")
    
    return {"message": "Donation status updated successfully"}

@api_router.delete("/admin/donations/{donation_id}")
async def delete_donation(donation_id: str, username: str = Depends(verify_token)):
    """Admin: Delete a donation record"""
    result = await db.donations.delete_one({"id": donation_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Donation not found")
    return {"message": "Donation deleted successfully"}

# Donation Analytics endpoints
@api_router.get("/donation-analytics")
async def get_donation_analytics(month: int, year: int):
    """Public: Get donation analytics for a specific month/year"""
    analytics = await db.donation_analytics.find_one(
        {"month": month, "year": year},
        {"_id": 0}
    )
    if not analytics:
        # Return empty data structure
        return {
            "month": month,
            "year": year,
            "total_donation_received": 0,
            "masjid_expense": 0,
            "masjid_maintenance": 0,
            "sadaqah": 0,
            "zakat_fund": 0,
            "event_expense": 0
        }
    return analytics

@api_router.get("/admin/donation-analytics")
async def get_all_donation_analytics(username: str = Depends(verify_token)):
    """Admin: Get all donation analytics records"""
    analytics = await db.donation_analytics.find({}, {"_id": 0}).sort([("year", -1), ("month", -1)]).to_list(100)
    return analytics

@api_router.post("/admin/donation-analytics")
async def save_donation_analytics(data: DonationAnalyticsCreate, username: str = Depends(verify_token)):
    """Admin: Save or update donation analytics for a month/year"""
    existing = await db.donation_analytics.find_one({"month": data.month, "year": data.year})
    
    if existing:
        # Update existing record
        await db.donation_analytics.update_one(
            {"month": data.month, "year": data.year},
            {"$set": {
                "total_donation_received": data.total_donation_received,
                "masjid_expense": data.masjid_expense,
                "masjid_maintenance": data.masjid_maintenance,
                "sadaqah": data.sadaqah,
                "zakat_fund": data.zakat_fund,
                "event_expense": data.event_expense,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        return {"message": "Donation analytics updated successfully"}
    else:
        # Create new record
        new_analytics = DonationAnalytics(**data.model_dump())
        doc = new_analytics.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.donation_analytics.insert_one(doc)
        return {"message": "Donation analytics created successfully"}

# Admin endpoint to view all user progress
@api_router.get("/admin/salah-progress")
async def get_all_salah_progress(username: str = Depends(verify_token)):
    """Admin: Get all users' salah progress"""
    # Get all users with their progress
    users = await db.google_users.find({}, {"_id": 0}).to_list(1000)
    
    result = []
    for user in users:
        progress = await db.salah_progress.find(
            {"user_id": user["user_id"]},
            {"_id": 0}
        ).sort("day", 1).to_list(30)
        
        # Calculate totals
        total_prayers = 0
        total_quran = 0
        total_taraweeh = 0
        
        for p in progress:
            prayers_today = sum([
                1 if p.get("fajr") else 0,
                1 if p.get("dhuhr") else 0,
                1 if p.get("asr") else 0,
                1 if p.get("maghrib") else 0,
                1 if p.get("isha") else 0
            ])
            total_prayers += prayers_today
            total_quran += 1 if p.get("quran") else 0
            total_taraweeh += 1 if p.get("taraweeh") else 0
        
        result.append({
            "user_id": user["user_id"],
            "email": user["email"],
            "name": user["name"],
            "picture": user.get("picture"),
            "total_prayers": total_prayers,
            "total_quran": total_quran,
            "total_taraweeh": total_taraweeh,
            "days_tracked": len(progress),
            "progress": progress
        })
    
    return result

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Email Subscription endpoints
@api_router.post("/subscribe")
async def subscribe_email(data: SubscribeRequest):
    """Public: Subscribe email for updates"""
    import re
    # Validate email format
    email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_regex, data.email):
        raise HTTPException(status_code=400, detail="Invalid email format")
    
    # Check if already subscribed
    existing = await db.email_subscriptions.find_one({"email": data.email.lower()})
    if existing:
        if existing.get("active"):
            raise HTTPException(status_code=400, detail="Email already subscribed")
        else:
            # Reactivate subscription
            await db.email_subscriptions.update_one(
                {"email": data.email.lower()},
                {"$set": {"active": True, "subscribed_at": datetime.now(timezone.utc).isoformat()}}
            )
            return {"message": "Subscription reactivated successfully"}
    
    # Create new subscription
    subscription = EmailSubscription(email=data.email.lower())
    doc = subscription.model_dump()
    doc['subscribed_at'] = doc['subscribed_at'].isoformat()
    await db.email_subscriptions.insert_one(doc)
    return {"message": "Subscribed successfully"}

@api_router.get("/admin/subscribers")
async def get_all_subscribers(username: str = Depends(verify_token)):
    """Admin: Get all email subscribers"""
    subscribers = await db.email_subscriptions.find({}, {"_id": 0}).sort("subscribed_at", -1).to_list(1000)
    return subscribers

@api_router.delete("/admin/subscribers/{subscriber_id}")
async def delete_subscriber(subscriber_id: str, username: str = Depends(verify_token)):
    """Admin: Delete a subscriber"""
    result = await db.email_subscriptions.delete_one({"id": subscriber_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Subscriber not found")
    return {"message": "Subscriber deleted successfully"}

# Visitor Counter endpoints
@api_router.post("/track-visit")
async def track_visit():
    """Public: Track a page visit"""
    result = await db.visitor_counter.find_one_and_update(
        {"id": "visitor_counter"},
        {"$inc": {"total_visits": 1}, "$set": {"last_updated": datetime.now(timezone.utc).isoformat()}},
        upsert=True,
        return_document=True
    )
    return {"total_visits": result.get("total_visits", 1) if result else 1}

@api_router.get("/visitor-count")
async def get_visitor_count():
    """Public: Get total visitor count"""
    counter = await db.visitor_counter.find_one({"id": "visitor_counter"}, {"_id": 0})
    if not counter:
        return {"total_visits": 0}
    return {"total_visits": counter.get("total_visits", 0)}

# Daily Motivation Quote endpoints
@api_router.get("/daily-quotes")
async def get_daily_quotes():
    """Public: Get all active daily quotes"""
    quotes = await db.daily_quotes.find({"active": True}, {"_id": 0}).sort("order", 1).to_list(100)
    return quotes

@api_router.get("/admin/daily-quotes")
async def get_all_daily_quotes(username: str = Depends(verify_token)):
    """Admin: Get all daily quotes"""
    quotes = await db.daily_quotes.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    return quotes

@api_router.post("/admin/daily-quotes")
async def create_daily_quote(quote: DailyQuoteCreate, username: str = Depends(verify_token)):
    """Admin: Create a new daily quote"""
    new_quote = DailyQuote(**quote.model_dump())
    doc = new_quote.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.daily_quotes.insert_one(doc)
    return {"message": "Quote created successfully", "id": new_quote.id}

@api_router.put("/admin/daily-quotes/{quote_id}")
async def update_daily_quote(quote_id: str, quote: DailyQuoteCreate, username: str = Depends(verify_token)):
    """Admin: Update a daily quote"""
    result = await db.daily_quotes.update_one(
        {"id": quote_id},
        {"$set": quote.model_dump()}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Quote not found")
    return {"message": "Quote updated successfully"}

@api_router.delete("/admin/daily-quotes/{quote_id}")
async def delete_daily_quote(quote_id: str, username: str = Depends(verify_token)):
    """Admin: Delete a daily quote"""
    result = await db.daily_quotes.delete_one({"id": quote_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Quote not found")
    return {"message": "Quote deleted successfully"}

# Fatwa Question endpoints
@api_router.post("/fatwa-questions")
async def submit_fatwa_question(data: FatwaQuestionCreate):
    """Public: Submit a fatwa question"""
    new_question = FatwaQuestion(**data.model_dump())
    doc = new_question.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.fatwa_questions.insert_one(doc)
    return {"message": "Question submitted successfully", "id": new_question.id}

@api_router.get("/admin/fatwa-questions")
async def get_all_fatwa_questions(username: str = Depends(verify_token)):
    """Admin: Get all fatwa questions"""
    questions = await db.fatwa_questions.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return questions

@api_router.put("/admin/fatwa-questions/{question_id}")
async def update_fatwa_question(question_id: str, update_data: FatwaQuestionUpdate, username: str = Depends(verify_token)):
    """Admin: Update fatwa question status and answer"""
    if update_data.status not in ["pending", "answered"]:
        raise HTTPException(status_code=400, detail="Invalid status. Must be 'pending' or 'answered'")
    
    result = await db.fatwa_questions.update_one(
        {"id": question_id},
        {"$set": {"status": update_data.status, "answer": update_data.answer}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    return {"message": "Question updated successfully"}

@api_router.delete("/admin/fatwa-questions/{question_id}")
async def delete_fatwa_question(question_id: str, username: str = Depends(verify_token)):
    """Admin: Delete a fatwa question"""
    result = await db.fatwa_questions.delete_one({"id": question_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    return {"message": "Question deleted successfully"}

# Include the router in the main app (must be after all endpoint definitions)
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    await init_default_admin()
    await init_prayer_times()
    logger.info("Application started")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
