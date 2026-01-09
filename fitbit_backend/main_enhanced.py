# CareLoop Backend - Enhanced API
# Task 14: Complete backend implementation with all endpoints

from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, Header
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional, List
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
import requests
import base64
import os
import jwt
import bcrypt
from dotenv import load_dotenv
import asyncpg
import asyncio
import random
import string

# Load environment variables
load_dotenv()

# --------------------
# App Initialization
# --------------------
app = FastAPI(title="CareLoop API", version="2.0.0")

# --------------------
# Database Connection Pool
# --------------------
db_pool = None

async def get_db():
    """Get database connection from pool"""
    global db_pool
    if db_pool is None:
        try:
            db_pool = await asyncpg.create_pool(
                host=os.getenv("DB_HOST", "localhost"),
                port=int(os.getenv("DB_PORT", 5432)),
                database=os.getenv("DB_NAME", "careloop"),
                user=os.getenv("DB_USER", "postgres"),
                password=os.getenv("DB_PASSWORD", ""),
                min_size=5,
                max_size=20
            )
        except Exception as e:
            print(f"Database connection failed: {e}")
            return None
    return db_pool

# --------------------
# Pydantic Models
# --------------------

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    date_of_birth: Optional[str] = None
    blood_type: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class VitalsRecord(BaseModel):
    systolic: Optional[int] = None
    diastolic: Optional[int] = None
    heart_rate: Optional[int] = None
    spo2: Optional[float] = None
    blood_sugar: Optional[float] = None
    temperature: Optional[float] = None
    weight: Optional[float] = None
    source: str = "manual"
    notes: Optional[str] = None
    location: Optional[dict] = None

class AlertCreate(BaseModel):
    alert_type: str
    severity: str
    title: str
    message: str
    vital_type: Optional[str] = None
    vital_value: Optional[float] = None
    threshold_value: Optional[float] = None
    escalation_tier: int = 1
    escalation_percentage: Optional[int] = None

class CaregiverInvite(BaseModel):
    caregiver_email: EmailStr
    relationship: str
    permissions: dict

class MedicationCreate(BaseModel):
    name: str
    dosage: str
    frequency: str
    time_of_day: List[str]
    start_date: str
    end_date: Optional[str] = None
    prescribing_doctor: Optional[str] = None
    purpose: Optional[str] = None
    pills_per_bottle: Optional[int] = None
    refill_reminder_days: int = 7

class MedicalConditionCreate(BaseModel):
    name: str
    diagnosis_date: Optional[str] = None
    severity: str
    status: str = "active"
    notes: Optional[str] = None

class AllergyCreate(BaseModel):
    allergen: str
    reaction: Optional[str] = None
    severity: str
    diagnosed_date: Optional[str] = None
    notes: Optional[str] = None

class EmergencyContactCreate(BaseModel):
    name: str
    relationship: str
    phone: str
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    is_primary: bool = False
    priority: int = 1

class NotificationRequest(BaseModel):
    recipient_id: str
    recipient_type: str
    notification_type: str
    message: str
    alert_id: Optional[str] = None

# --------------------
# Authentication
# --------------------

security = HTTPBearer()
SECRET_KEY = os.getenv("JWT_SECRET", "careloop-secret-key-change-in-production-2024")
ALGORITHM = "HS256"

def create_access_token(user_id: str, email: str, role: str):
    """Create JWT access token"""
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verify JWT token"""
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

# --------------------
# CORS Configuration
# --------------------

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
        FRONTEND_URL,
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------
# Fitbit OAuth Configuration
# --------------------

CLIENT_ID = os.getenv("FITBIT_CLIENT_ID", "23TVXP")
CLIENT_SECRET = os.getenv("FITBIT_CLIENT_SECRET", "e68a933be16b5a2588d862c37d755a22")
REDIRECT_URI = os.getenv("FITBIT_REDIRECT_URI", "http://localhost:8080/callback")

token_store = {}

# --------------------
# Test & Health Check
# --------------------

@app.get("/")
def root():
    return {
        "name": "CareLoop API",
        "version": "2.0.0",
        "status": "running",
        "endpoints": [
            "/auth/register",
            "/auth/login",
            "/vitals",
            "/alerts",
            "/caregivers",
            "/medications",
            "/medical-history",
            "/emergency-contacts"
        ]
    }

@app.get("/test")
def test():
    return {"status": "backend working", "timestamp": datetime.utcnow().isoformat()}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    db_status = "disconnected"
    try:
        pool = await get_db()
        if pool:
            async with pool.acquire() as conn:
                await conn.fetchval("SELECT 1")
            db_status = "connected"
    except:
        pass
    
    return {
        "status": "healthy",
        "database": db_status,
        "timestamp": datetime.utcnow().isoformat()
    }

# --------------------
# Authentication Endpoints
# --------------------

@app.post("/auth/register")
async def register(user: UserCreate):
    """Register a new user"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        # Check if user exists
        existing = await conn.fetchrow(
            "SELECT id FROM users WHERE email = $1",
            user.email
        )
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Hash password and insert user
        password_hash = hash_password(user.password)
        user_id = await conn.fetchval(
            """
            INSERT INTO users (email, password_hash, role, first_name, last_name, phone, date_of_birth, blood_type)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id
            """,
            user.email, password_hash, user.role, user.first_name, user.last_name,
            user.phone, user.date_of_birth, user.blood_type
        )
        
        token = create_access_token(str(user_id), user.email, user.role)
        
        return {
            "user_id": str(user_id),
            "email": user.email,
            "role": user.role,
            "access_token": token,
            "token_type": "bearer"
        }

@app.post("/auth/login")
async def login(credentials: UserLogin):
    """User login"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        user = await conn.fetchrow(
            "SELECT id, email, password_hash, role, first_name, last_name FROM users WHERE email = $1",
            credentials.email
        )
        
        if not user or not verify_password(credentials.password, user['password_hash']):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Update last login
        await conn.execute(
            "UPDATE users SET last_login = $1 WHERE id = $2",
            datetime.utcnow(), user['id']
        )
        
        token = create_access_token(str(user['id']), user['email'], user['role'])
        
        return {
            "user_id": str(user['id']),
            "email": user['email'],
            "role": user['role'],
            "first_name": user['first_name'],
            "last_name": user['last_name'],
            "access_token": token,
            "token_type": "bearer"
        }

@app.get("/auth/me")
async def get_current_user(user_data: dict = Depends(verify_token)):
    """Get current user info"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        user = await conn.fetchrow(
            "SELECT id, email, role, first_name, last_name, phone, date_of_birth, blood_type FROM users WHERE id = $1",
            user_data['user_id']
        )
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return dict(user)

# --------------------
# Vitals Endpoints
# --------------------

@app.post("/vitals")
async def create_vitals(vitals: VitalsRecord, user_data: dict = Depends(verify_token)):
    """Record new vitals"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        vitals_id = await conn.fetchval(
            """
            INSERT INTO vitals_history 
            (user_id, systolic, diastolic, heart_rate, spo2, blood_sugar, temperature, weight, source, notes, location)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)
            RETURNING id
            """,
            user_data['user_id'], vitals.systolic, vitals.diastolic, vitals.heart_rate,
            vitals.spo2, vitals.blood_sugar, vitals.temperature, vitals.weight,
            vitals.source, vitals.notes, vitals.location
        )
        
        return {"id": str(vitals_id), "message": "Vitals recorded successfully"}

@app.get("/vitals")
async def get_vitals(days: int = 7, user_data: dict = Depends(verify_token)):
    """Get vitals history"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        vitals = await conn.fetch(
            """
            SELECT * FROM vitals_history 
            WHERE user_id = $1 AND recorded_at >= NOW() - INTERVAL '%s days'
            ORDER BY recorded_at DESC
            """,
            user_data['user_id'], days
        )
        
        return [dict(v) for v in vitals]

# --------------------
# Alerts Endpoints
# --------------------

@app.post("/alerts")
async def create_alert(alert: AlertCreate, user_data: dict = Depends(verify_token)):
    """Create a new alert"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        alert_id = await conn.fetchval(
            """
            INSERT INTO alerts 
            (user_id, alert_type, severity, title, message, vital_type, vital_value, threshold_value, escalation_tier, escalation_percentage)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING id
            """,
            user_data['user_id'], alert.alert_type, alert.severity, alert.title,
            alert.message, alert.vital_type, alert.vital_value, alert.threshold_value,
            alert.escalation_tier, alert.escalation_percentage
        )
        
        return {"id": str(alert_id), "message": "Alert created"}

@app.get("/alerts")
async def get_alerts(unread_only: bool = False, user_data: dict = Depends(verify_token)):
    """Get user alerts"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    query = "SELECT * FROM alerts WHERE user_id = $1"
    if unread_only:
        query += " AND is_read = false"
    query += " ORDER BY created_at DESC LIMIT 50"
    
    async with pool.acquire() as conn:
        alerts = await conn.fetch(query, user_data['user_id'])
        return [dict(a) for a in alerts]

@app.patch("/alerts/{alert_id}/read")
async def mark_alert_read(alert_id: str, user_data: dict = Depends(verify_token)):
    """Mark alert as read"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        await conn.execute(
            "UPDATE alerts SET is_read = true WHERE id = $1 AND user_id = $2",
            alert_id, user_data['user_id']
        )
        return {"message": "Alert marked as read"}

# --------------------
# Caregiver Endpoints
# --------------------

@app.post("/caregivers/invite")
async def invite_caregiver(invite: CaregiverInvite, user_data: dict = Depends(verify_token)):
    """Invite a caregiver"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    # Generate invite code
    invite_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
    
    async with pool.acquire() as conn:
        # Find caregiver by email
        caregiver = await conn.fetchrow(
            "SELECT id FROM users WHERE email = $1",
            invite.caregiver_email
        )
        
        if not caregiver:
            return {"error": "Caregiver not found", "invite_code": invite_code}
        
        # Create caregiver relationship
        await conn.execute(
            """
            INSERT INTO caregivers (patient_id, caregiver_id, relationship, invite_code, permissions, status)
            VALUES ($1, $2, $3, $4, $5::jsonb, 'pending')
            ON CONFLICT (patient_id, caregiver_id) DO UPDATE SET invite_code = $4
            """,
            user_data['user_id'], caregiver['id'], invite.relationship,
            invite_code, invite.permissions
        )
        
        return {
            "message": "Caregiver invited",
            "invite_code": invite_code
        }

@app.get("/caregivers")
async def get_caregivers(user_data: dict = Depends(verify_token)):
    """Get user's caregivers"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        caregivers = await conn.fetch(
            """
            SELECT c.*, u.first_name, u.last_name, u.email, u.phone
            FROM caregivers c
            JOIN users u ON c.caregiver_id = u.id
            WHERE c.patient_id = $1 AND c.status = 'active'
            """,
            user_data['user_id']
        )
        
        return [dict(cg) for cg in caregivers]

# --------------------
# Medication Endpoints
# --------------------

@app.post("/medications")
async def create_medication(med: MedicationCreate, user_data: dict = Depends(verify_token)):
    """Add a new medication"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        med_id = await conn.fetchval(
            """
            INSERT INTO medications 
            (user_id, name, dosage, frequency, time_of_day, start_date, end_date, prescribing_doctor, purpose, pills_per_bottle, refill_reminder_days)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING id
            """,
            user_data['user_id'], med.name, med.dosage, med.frequency, med.time_of_day,
            med.start_date, med.end_date, med.prescribing_doctor, med.purpose,
            med.pills_per_bottle, med.refill_reminder_days
        )
        
        return {"id": str(med_id), "message": "Medication added"}

@app.get("/medications")
async def get_medications(user_data: dict = Depends(verify_token)):
    """Get user's medications"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        meds = await conn.fetch(
            "SELECT * FROM medications WHERE user_id = $1 AND status = 'active' ORDER BY created_at DESC",
            user_data['user_id']
        )
        
        return [dict(m) for m in meds]

# --------------------
# Medical History Endpoints
# --------------------

@app.post("/medical/conditions")
async def create_condition(condition: MedicalConditionCreate, user_data: dict = Depends(verify_token)):
    """Add medical condition"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        cond_id = await conn.fetchval(
            """
            INSERT INTO medical_conditions (user_id, name, diagnosis_date, severity, status, notes)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id
            """,
            user_data['user_id'], condition.name, condition.diagnosis_date,
            condition.severity, condition.status, condition.notes
        )
        
        return {"id": str(cond_id), "message": "Condition added"}

@app.post("/medical/allergies")
async def create_allergy(allergy: AllergyCreate, user_data: dict = Depends(verify_token)):
    """Add allergy"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        allergy_id = await conn.fetchval(
            """
            INSERT INTO allergies (user_id, allergen, reaction, severity, diagnosed_date, notes)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id
            """,
            user_data['user_id'], allergy.allergen, allergy.reaction,
            allergy.severity, allergy.diagnosed_date, allergy.notes
        )
        
        return {"id": str(allergy_id), "message": "Allergy added"}

@app.get("/medical/conditions")
async def get_conditions(user_data: dict = Depends(verify_token)):
    """Get medical conditions"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        conditions = await conn.fetch(
            "SELECT * FROM medical_conditions WHERE user_id = $1 ORDER BY created_at DESC",
            user_data['user_id']
        )
        
        return [dict(c) for c in conditions]

@app.get("/medical/allergies")
async def get_allergies(user_data: dict = Depends(verify_token)):
    """Get allergies"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        allergies = await conn.fetch(
            "SELECT * FROM allergies WHERE user_id = $1 ORDER BY created_at DESC",
            user_data['user_id']
        )
        
        return [dict(a) for a in allergies]

# --------------------
# Emergency Contacts Endpoints
# --------------------

@app.post("/emergency-contacts")
async def create_emergency_contact(contact: EmergencyContactCreate, user_data: dict = Depends(verify_token)):
    """Add emergency contact"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        contact_id = await conn.fetchval(
            """
            INSERT INTO emergency_contacts (user_id, name, relationship, phone, email, address, is_primary, priority)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id
            """,
            user_data['user_id'], contact.name, contact.relationship, contact.phone,
            contact.email, contact.address, contact.is_primary, contact.priority
        )
        
        return {"id": str(contact_id), "message": "Emergency contact added"}

@app.get("/emergency-contacts")
async def get_emergency_contacts(user_data: dict = Depends(verify_token)):
    """Get emergency contacts"""
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        contacts = await conn.fetch(
            "SELECT * FROM emergency_contacts WHERE user_id = $1 ORDER BY priority ASC",
            user_data['user_id']
        )
        
        return [dict(c) for c in contacts]

# --------------------
# Notification Endpoints (Placeholders for Twilio/SendGrid/Firebase)
# --------------------

@app.post("/notifications/send")
async def send_notification(notification: NotificationRequest, user_data: dict = Depends(verify_token)):
    """Send notification (SMS/Email/Push)"""
    # In production, implement actual Twilio/SendGrid/Firebase integration
    # For now, just log to database
    
    pool = await get_db()
    if not pool:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    async with pool.acquire() as conn:
        await conn.execute(
            """
            INSERT INTO notification_log 
            (user_id, recipient_type, recipient_id, notification_type, message_content, status)
            VALUES ($1, $2, $3, $4, $5, 'sent')
            """,
            user_data['user_id'], notification.recipient_type, notification.recipient_id,
            notification.notification_type, notification.message
        )
    
    return {"message": "Notification sent (simulated)"}

# --------------------
# Fitbit OAuth (existing code)
# --------------------

@app.get("/login")
def fitbit_login():
    fitbit_auth_url = (
        "https://www.fitbit.com/oauth2/authorize"
        "?response_type=code"
        f"&client_id={CLIENT_ID}"
        "&scope=profile%20activity%20heartrate%20sleep%20oxygen_saturation%20weight"
        f"&redirect_uri={REDIRECT_URI}"
    )
    return RedirectResponse(fitbit_auth_url)

@app.get("/callback")
def fitbit_callback(code: str):
    """Handles Fitbit OAuth callback"""
    auth_header = base64.b64encode(f"{CLIENT_ID}:{CLIENT_SECRET}".encode()).decode()
    
    response = requests.post(
        "https://api.fitbit.com/oauth2/token",
        headers={
            "Authorization": f"Basic {auth_header}",
            "Content-Type": "application/x-www-form-urlencoded"
        },
        data={
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": REDIRECT_URI
        }
    )
    
    if response.status_code == 200:
        tokens = response.json()
        user_id = tokens.get("user_id")
        token_store[user_id] = {
            "access_token": tokens["access_token"],
            "refresh_token": tokens["refresh_token"]
        }
        return RedirectResponse(f"{FRONTEND_URL}/dashboard?fitbit_connected=true")
    else:
        return RedirectResponse(f"{FRONTEND_URL}/dashboard?fitbit_error=true")

# --------------------
# Startup/Shutdown Events
# --------------------

@app.on_event("startup")
async def startup():
    """Initialize database connection pool on startup"""
    await get_db()
    print("✅ CareLoop API started successfully")
    print(f"📊 Database connection: {'✓ Connected' if db_pool else '✗ Failed'}")

@app.on_event("shutdown")
async def shutdown():
    """Close database connection pool on shutdown"""
    global db_pool
    if db_pool:
        await db_pool.close()
        print("Database connection pool closed")
