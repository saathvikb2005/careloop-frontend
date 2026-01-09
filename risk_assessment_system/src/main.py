from dataclasses import dataclass
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import statistics
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import uvicorn
from bson import ObjectId

# Import alert models and database
from .alert_models import (
    AlertGenerator, AlertCreate, AlertDocument, 
    AlertResponse, AlertListResponse, Severity, AlertType
)
from .alert_db import AlertDatabase
from .vitals_db import VitalsDatabase


# =========================
# HELPER FUNCTIONS
# =========================

def serialize_doc(doc: Dict) -> Dict:
    """Convert MongoDB document to JSON-serializable dict by converting ObjectId to string"""
    if doc is None:
        return None
    
    result = {}
    for key, value in doc.items():
        if isinstance(value, ObjectId):
            result[key] = str(value)
        elif isinstance(value, dict):
            result[key] = serialize_doc(value)
        elif isinstance(value, list):
            result[key] = [serialize_doc(item) if isinstance(item, dict) else item for item in value]
        else:
            result[key] = value
    return result


def serialize_docs(docs: List[Dict]) -> List[Dict]:
    """Serialize a list of MongoDB documents"""
    return [serialize_doc(doc) for doc in docs]


# =========================
# API MODELS (Pydantic)
# =========================

class VitalRecordAPI(BaseModel):
    """API model for vital record input"""
    timestamp: str = Field(..., description="ISO format datetime", example="2026-01-09T10:30:00")
    sbp: int = Field(..., ge=50, le=250, description="Systolic Blood Pressure")
    dbp: int = Field(..., ge=30, le=150, description="Diastolic Blood Pressure")
    hr: int = Field(..., ge=30, le=200, description="Heart Rate")
    spo2: int = Field(..., ge=70, le=100, description="Oxygen Saturation (%)")
    sugar: int = Field(..., ge=50, le=500, description="Blood Sugar (mg/dL)")


class PatientProfileAPI(BaseModel):
    """API model for patient profile input"""
    patient_id: str = Field(..., example="P001")
    age: int = Field(..., ge=0, le=120)
    diabetes: bool = False
    hypertension: bool = False
    heart_disease: bool = False
    respiratory_disease: bool = False


class RiskAssessmentRequest(BaseModel):
    """API Request model"""
    patient: PatientProfileAPI
    vitals: List[VitalRecordAPI] = Field(..., min_items=1, description="At least one vital reading required")


class RiskAssessmentResponse(BaseModel):
    """API Response model"""
    status: str = "success"
    data: Dict = Field(..., description="Risk assessment data")


# =========================
# ADDITIONAL API MODELS
# =========================

class VitalsCreateRequest(BaseModel):
    """Create a vitals record in MongoDB (simplified input)."""
    user_id: str = Field(..., description="User identifier")
    patient_id: str = Field(..., description="Patient identifier (ObjectId string or plain string)")
    recorded_at: Optional[str] = Field(default=None, description="ISO datetime. Defaults to now")

    sbp: int = Field(..., ge=50, le=250, description="Systolic Blood Pressure")
    dbp: int = Field(..., ge=30, le=150, description="Diastolic Blood Pressure")
    hr: int = Field(..., ge=30, le=200, description="Heart Rate")
    spo2: int = Field(..., ge=70, le=100, description="Oxygen Saturation (%)")
    sugar: int = Field(..., ge=50, le=500, description="Blood Sugar (mg/dL)")

    temperature: Optional[float] = Field(default=None, description="Body temperature")
    respiratory_rate: Optional[int] = Field(default=None, description="Breaths per minute")
    weight: Optional[float] = Field(default=None, description="Weight")
    height: Optional[float] = Field(default=None, description="Height")

    source: Optional[str] = Field(default="manual_entry")
    accuracy: Optional[str] = Field(default="high")
    confidence_score: Optional[float] = Field(default=0.95, ge=0.0, le=1.0)
    notes: Optional[str] = None
    symptoms: List[str] = []
    medication_taken: Optional[bool] = None


class AlertAcknowledgeRequest(BaseModel):
    acknowledged_by: Dict[str, str]
    note: Optional[str] = None


class AlertResolveRequest(BaseModel):
    resolved_by: Dict[str, str]
    note: Optional[str] = None


# =========================
# DATA MODELS
# =========================

@dataclass
class PatientProfile:
    patient_id: str
    age: int
    diabetes: bool
    hypertension: bool
    heart_disease: bool
    respiratory_disease: bool


@dataclass
class VitalRecord:
    timestamp: datetime
    sbp: int          # Systolic BP
    dbp: int          # Diastolic BP
    hr: int           # Heart Rate
    spo2: int         # Oxygen Saturation
    sugar: int        # Blood Sugar


# =========================
# FEATURE ENGINEERING
# =========================

class FeatureEngineer:

    @staticmethod
    def compute_features(vitals: List[VitalRecord]) -> Dict:
        features = {}

        if len(vitals) < 2:
            return {
                "bp_trend": "unknown",
                "hr_variance": 0,
                "spo2_drop_count": 0,
                "sugar_spike_count": 0,
                "missed_readings": 1,
                "time_since_last_reading": 9999
            }

        vitals_sorted = sorted(vitals, key=lambda v: v.timestamp)

        # BP Trend
        first = vitals_sorted[0]
        last = vitals_sorted[-1]
        if last.sbp > first.sbp:
            features["bp_trend"] = "rising"
        elif last.sbp < first.sbp:
            features["bp_trend"] = "falling"
        else:
            features["bp_trend"] = "stable"

        # HR Variance
        hr_values = [v.hr for v in vitals_sorted]
        features["hr_variance"] = statistics.pstdev(hr_values)

        # SPO2 Drops
        features["spo2_drop_count"] = sum(1 for v in vitals_sorted if v.spo2 < 94)

        # Sugar Spikes
        features["sugar_spike_count"] = sum(1 for v in vitals_sorted if v.sugar > 180)

        # Missed readings (gap > 6 hours)
        missed = 0
        for i in range(1, len(vitals_sorted)):
            gap = vitals_sorted[i].timestamp - vitals_sorted[i - 1].timestamp
            if gap > timedelta(hours=6):
                missed += 1
        features["missed_readings"] = missed

        # Time since last reading
        features["time_since_last_reading"] = (
            datetime.now() - vitals_sorted[-1].timestamp
        ).total_seconds() / 60

        return features


# =========================
# RISK SCORING ENGINE
# =========================

class RiskScorer:

    @staticmethod
    def calculate_current_risk(vital: VitalRecord) -> int:
        risk = 0

        if vital.sbp > 140 or vital.dbp > 90:
            risk += 10
        if vital.hr < 50 or vital.hr > 100:
            risk += 8
        if vital.spo2 < 94:
            risk += 12
        if vital.sugar > 180:
            risk += 10

        return risk


    @staticmethod
    def calculate_trend_risk(features: Dict) -> int:
        risk = 0

        if features["bp_trend"] == "rising":
            risk += 8
        if features["hr_variance"] > 10:
            risk += 7
        if features["spo2_drop_count"] >= 2:
            risk += 10
        if features["missed_readings"] > 0:
            risk += 10

        return risk


    @staticmethod
    def calculate_history_risk(profile: PatientProfile) -> int:
        risk = 0

        if profile.diabetes:
            risk += 5
        if profile.hypertension:
            risk += 7
        if profile.heart_disease:
            risk += 10
        if profile.age >= 70:
            risk += 5

        return risk


    @staticmethod
    def compute_total_risk(
        profile: PatientProfile,
        vitals: List[VitalRecord]
    ) -> Dict:

        latest_vital = vitals[-1]
        features = FeatureEngineer.compute_features(vitals)

        current_risk = RiskScorer.calculate_current_risk(latest_vital)
        trend_risk = RiskScorer.calculate_trend_risk(features)
        history_risk = RiskScorer.calculate_history_risk(profile)

        total_risk = min(100, current_risk + trend_risk + history_risk)

        if total_risk <= 10:
            level = "LOW"
        elif total_risk <= 40:
            level = "MEDIUM"
        elif total_risk <= 70:
            level = "HIGH"
        else:
            level = "CRITICAL"

        reasons = []
        if features["bp_trend"] == "rising":
            reasons.append("Blood pressure consistently rising")
        if features["spo2_drop_count"] > 0:
            reasons.append("SpO2 dropped below safe range")
        if profile.hypertension:
            reasons.append("Patient has hypertension history")

        return {
            "riskPercentage": total_risk,
            "riskLevel": level,
            "contributors": {
                "currentVitals": current_risk,
                "trendBehavior": trend_risk,
                "medicalHistory": history_risk
            },
            "reasons": reasons,
            "timestamp": datetime.now().isoformat()
        }


# =========================
# ACTION ENGINE
# =========================

class ActionEngine:

    @staticmethod
    def decide_action(risk_percentage: int) -> str:
        if risk_percentage <= 10:
            return "No action"
        elif risk_percentage <= 25:
            return "Notify Patient"
        elif risk_percentage <= 40:
            return "Notify Caregiver"
        elif risk_percentage <= 60:
            return "Notify Caregiver + Family"
        elif risk_percentage <= 80:
            return "Notify Doctor"
        else:
            return "Emergency Alert (Hospital)"


# =========================
# PIPELINE ARCHITECTURE
# =========================

@dataclass
class RiskOutput:
    """Simplified risk output structure"""
    patient_id: str
    risk_percentage: int
    risk_level: str
    recommended_action: str
    timestamp: str
    
    def to_dict(self):
        return {
            "patient_id": self.patient_id,
            "risk_percentage": self.risk_percentage,
            "risk_level": self.risk_level,
            "recommended_action": self.recommended_action,
            "timestamp": self.timestamp
        }


class RiskAssessmentPipeline:
    """
    Pipeline Structure:
    Input → Feature Extraction → Risk Calculation → Action Decision → Output
    """
    
    def __init__(self):
        self.feature_engineer = FeatureEngineer()
        self.risk_scorer = RiskScorer()
        self.action_engine = ActionEngine()
    
    def process(self, profile: PatientProfile, vitals: List[VitalRecord]) -> RiskOutput:
        """Main pipeline execution"""
        # Stage 1: Validation
        self._validate_input(profile, vitals)
        
        # Stage 2: Feature Extraction
        features = self.feature_engineer.compute_features(vitals)
        
        # Stage 3: Risk Calculation
        risk_result = self.risk_scorer.compute_total_risk(profile, vitals)
        
        # Stage 4: Action Decision
        action = self.action_engine.decide_action(risk_result["riskPercentage"])
        
        # Stage 5: Generate Simplified Output
        output = RiskOutput(
            patient_id=profile.patient_id,
            risk_percentage=risk_result["riskPercentage"],
            risk_level=risk_result["riskLevel"],
            recommended_action=action,
            timestamp=risk_result["timestamp"]
        )
        
        return output
    
    def _validate_input(self, profile: PatientProfile, vitals: List[VitalRecord]):
        """Validate pipeline inputs"""
        if not vitals:
            raise ValueError("Vitals list cannot be empty")
        if not profile.patient_id:
            raise ValueError("Patient ID is required")


# =========================
# FASTAPI SERVER
# =========================

app = FastAPI(
    title="Patient Risk Assessment API",
    description="Real-time patient risk scoring system based on vitals and medical history",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, PUT, DELETE, OPTIONS, etc.)
    allow_headers=["*"],  # Allow all headers
)

# Initialize Pipeline and Databases
pipeline = RiskAssessmentPipeline()
alert_db = AlertDatabase()  # Uses MongoDB Atlas connection by default
vitals_db = VitalsDatabase()  # Vitals database connection


@app.get("/")
def root():
    """Health check endpoint"""
    return {
        "service": "Patient Risk Assessment API",
        "status": "running",
        "version": "1.0.0",
        "endpoints": {
            "POST /assess-risk": "Calculate patient risk score",
            "POST /assess-and-alert": "Assess and create alert",
            "GET /alerts/{patient_id}": "Get patient alerts",
            "GET /health": "Health check",
            "GET /docs": "API documentation"
        }
    }


@app.get("/health")
def health_check():
    """Health check endpoint with database connection status"""
    db_status = "connected"
    try:
        # Test database connection
        alert_db.client.server_info()
    except Exception as e:
        db_status = f"disconnected: {str(e)}"
    
    return {
        "status": "healthy", 
        "timestamp": datetime.now().isoformat(),
        "database": db_status
    }


@app.post("/assess-risk", response_model=RiskAssessmentResponse)
def assess_risk(request: RiskAssessmentRequest, create_alert: bool = False):
    """
    Assess patient risk based on vitals and medical history
    
    Query Parameters:
        create_alert: If true, automatically creates and saves alert to MongoDB when risk > 25%
    """
    try:
        # Convert API models to dataclasses
        profile = PatientProfile(
            patient_id=request.patient.patient_id,
            age=request.patient.age,
            diabetes=request.patient.diabetes,
            hypertension=request.patient.hypertension,
            heart_disease=request.patient.heart_disease,
            respiratory_disease=request.patient.respiratory_disease
        )
        
        vitals = [
            VitalRecord(
                timestamp=datetime.fromisoformat(v.timestamp),
                sbp=v.sbp,
                dbp=v.dbp,
                hr=v.hr,
                spo2=v.spo2,
                sugar=v.sugar
            )
            for v in request.vitals
        ]
        
        # Process through pipeline
        risk_output = pipeline.process(profile, vitals)
        
        response_data = risk_output.to_dict()
        
        # Optionally create alert and save to database
        if create_alert and risk_output.risk_percentage > 25:
            try:
                alert_create = AlertGenerator.create_from_risk_assessment(
                    patient_id=request.patient.patient_id,
                    user_id=request.patient.patient_id,
                    risk_data=response_data,
                    vital_record={
                        'sbp': request.vitals[-1].sbp,
                        'dbp': request.vitals[-1].dbp,
                        'hr': request.vitals[-1].hr,
                        'spo2': request.vitals[-1].spo2,
                        'sugar': request.vitals[-1].sugar,
                        'timestamp': request.vitals[-1].timestamp
                    }
                )
                alert_document = AlertGenerator.create_alert_document(alert_create)
                
                # Save to MongoDB
                alert_id = alert_db.create_alert(alert_document)
                
                response_data['alert_created'] = True
                response_data['alert_id'] = alert_id
                response_data['alert_severity'] = alert_document.severity
            except Exception as alert_error:
                response_data['alert_created'] = False
                response_data['alert_error'] = str(alert_error)
        
        return RiskAssessmentResponse(
            status="success",
            data=response_data
        )
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@app.post("/assess-and-alert")
def assess_risk_and_create_alert(request: RiskAssessmentRequest, user_id: str = None):
    """
    Combined endpoint: Assess risk AND create alert if needed
    
    This endpoint:
    1. Performs risk assessment
    2. Automatically creates alert if risk > 25%
    3. Saves alert to MongoDB
    4. Returns both risk data and alert document
    """
    try:
        # Convert API models to dataclasses
        profile = PatientProfile(
            patient_id=request.patient.patient_id,
            age=request.patient.age,
            diabetes=request.patient.diabetes,
            hypertension=request.patient.hypertension,
            heart_disease=request.patient.heart_disease,
            respiratory_disease=request.patient.respiratory_disease
        )
        
        vitals = [
            VitalRecord(
                timestamp=datetime.fromisoformat(v.timestamp),
                sbp=v.sbp,
                dbp=v.dbp,
                hr=v.hr,
                spo2=v.spo2,
                sugar=v.sugar
            )
            for v in request.vitals
        ]
        
        # Process through pipeline
        risk_output = pipeline.process(profile, vitals)
        risk_data = risk_output.to_dict()
        
        response = {
            "status": "success",
            "risk_assessment": risk_data,
            "alert": None
        }
        
        # Create alert if risk is significant
        if risk_output.risk_percentage > 25:
            alert_create = AlertGenerator.create_from_risk_assessment(
                patient_id=request.patient.patient_id,
                user_id=user_id or request.patient.patient_id,
                risk_data=risk_data,
                vital_record={
                    'sbp': request.vitals[-1].sbp,
                    'dbp': request.vitals[-1].dbp,
                    'hr': request.vitals[-1].hr,
                    'spo2': request.vitals[-1].spo2,
                    'sugar': request.vitals[-1].sugar,
                    'timestamp': request.vitals[-1].timestamp
                }
            )
            
            alert_document = AlertGenerator.create_alert_document(alert_create)
            
            # Save to MongoDB
            alert_id = alert_db.create_alert(alert_document)
            
            response["alert"] = alert_document.dict()
            response["alert_created"] = True
            response["alert_saved_to_db"] = True
        else:
            response["alert_created"] = False
            response["alert_reason"] = "Risk percentage below threshold (25%)"
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing error: {str(e)}")


@app.post("/batch-assess-risk")
def batch_assess_risk(requests: List[RiskAssessmentRequest]):
    """Batch assess risk for multiple patients."""
    results = []
    for req in requests:
        try:
            profile = PatientProfile(
                patient_id=req.patient.patient_id,
                age=req.patient.age,
                diabetes=req.patient.diabetes,
                hypertension=req.patient.hypertension,
                heart_disease=req.patient.heart_disease,
                respiratory_disease=req.patient.respiratory_disease
            )

            vitals = [
                VitalRecord(
                    timestamp=datetime.fromisoformat(v.timestamp),
                    sbp=v.sbp,
                    dbp=v.dbp,
                    hr=v.hr,
                    spo2=v.spo2,
                    sugar=v.sugar
                )
                for v in req.vitals
            ]

            risk_output = pipeline.process(profile, vitals)
            results.append({"status": "success", "data": risk_output.to_dict()})
        except Exception as e:
            results.append({
                "status": "error",
                "patient_id": getattr(getattr(req, "patient", None), "patient_id", None),
                "detail": str(e)
            })

    return {
        "status": "success",
        "count": len(results),
        "results": results
    }


@app.post("/create-alert", response_model=AlertResponse)
def create_alert(alert_create: AlertCreate):
    """Create an alert manually and persist it to MongoDB."""
    try:
        alert_document = AlertGenerator.create_alert_document(alert_create)
        alert_db.create_alert(alert_document)
        return AlertResponse(status="success", alert=alert_document)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating alert: {str(e)}")


@app.put("/alerts/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: str, body: AlertAcknowledgeRequest):
    """Mark an alert as acknowledged."""
    try:
        updated = alert_db.update_alert_status(
            alert_id=alert_id,
            status="acknowledged",
            updated_by=body.acknowledged_by,
            note=body.note
        )
        if not updated:
            raise HTTPException(status_code=404, detail=f"Alert not found or not updated: {alert_id}")
        return {"status": "success", "alert_id": alert_id, "updated": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error acknowledging alert: {str(e)}")


@app.put("/alerts/{alert_id}/resolve")
def resolve_alert(alert_id: str, body: AlertResolveRequest):
    """Mark an alert as resolved."""
    try:
        updated = alert_db.update_alert_status(
            alert_id=alert_id,
            status="resolved",
            updated_by=body.resolved_by,
            note=body.note
        )
        if not updated:
            raise HTTPException(status_code=404, detail=f"Alert not found or not updated: {alert_id}")
        return {"status": "success", "alert_id": alert_id, "updated": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error resolving alert: {str(e)}")


@app.put("/alerts/{alert_id}/escalate")
def escalate_alert(alert_id: str):
    """Escalate an alert by increasing priority + escalation level."""
    try:
        updated = alert_db.escalate_alert(alert_id)
        if not updated:
            raise HTTPException(status_code=404, detail=f"Alert not found or cannot be escalated: {alert_id}")
        return {"status": "success", "alert_id": alert_id, "updated": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error escalating alert: {str(e)}")


@app.get("/alerts/user/{user_id}/active")
def get_active_alerts_alias(user_id: str):
    """Alias route for active alerts (matches some docs/clients)."""
    return get_active_alerts(user_id)


@app.get("/alerts/user/{user_id}/stats")
def get_statistics_alias(user_id: str):
    """Alias route for alert statistics."""
    return get_statistics(user_id=user_id)


@app.post("/vitals/create")
def create_vitals(body: VitalsCreateRequest):
    """Create a vitals record in MongoDB following the vitals schema used by seed scripts."""
    try:
        recorded_at = datetime.now()
        if body.recorded_at:
            recorded_at = datetime.fromisoformat(body.recorded_at)

        patient_id_value = body.patient_id
        try:
            if len(body.patient_id) == 24:
                patient_id_value = ObjectId(body.patient_id)
        except Exception:
            patient_id_value = body.patient_id

        # Simple flagging similar to schema expectations
        abnormal = (
            body.sbp > 140 or body.dbp > 90 or body.hr > 100 or body.hr < 50 or body.spo2 < 94 or body.sugar > 180
        )
        critical = (
            body.sbp >= 180 or body.dbp >= 120 or body.spo2 <= 90 or body.hr >= 130 or body.hr <= 40 or body.sugar >= 300 or body.sugar <= 60
        )

        vitals_doc: Dict = {
            "vitals_id": f"vitals_{int(recorded_at.timestamp())}",
            "user_id": body.user_id,
            "patient_id": patient_id_value,
            "recorded_at": recorded_at,

            "heart_rate": {"value": body.hr, "unit": "bpm", "measured_at": recorded_at},
            "blood_pressure": {"systolic": body.sbp, "diastolic": body.dbp, "unit": "mmHg", "measured_at": recorded_at},
            "blood_sugar": {"value": body.sugar, "unit": "mg/dL", "meal_context": "random", "measured_at": recorded_at},
            "oxygen_saturation": {"value": body.spo2, "unit": "%", "measured_at": recorded_at},

            "source": body.source or "manual_entry",
            "accuracy": body.accuracy or "high",
            "confidence_score": body.confidence_score if body.confidence_score is not None else 0.95,
            "notes": body.notes,
            "symptoms": body.symptoms or [],
            "medication_taken": body.medication_taken,

            "flags": {
                "abnormal": bool(abnormal),
                "critical": bool(critical),
                "requires_attention": bool(abnormal or critical),
                "verified": False
            },
            "generated_alerts": [],
            "created_at": recorded_at,
            "updated_at": recorded_at
        }

        if body.temperature is not None:
            vitals_doc["temperature"] = {"value": body.temperature, "unit": "celsius", "location": "oral", "measured_at": recorded_at}
        if body.respiratory_rate is not None:
            vitals_doc["respiratory_rate"] = {"value": body.respiratory_rate, "unit": "breaths/min", "measured_at": recorded_at}
        if body.weight is not None:
            vitals_doc["weight"] = {"value": body.weight, "unit": "kg", "measured_at": recorded_at}
        if body.height is not None:
            vitals_doc["height"] = {"value": body.height, "unit": "cm", "measured_at": recorded_at}

        inserted_id = vitals_db.create_vitals(vitals_doc)
        return {
            "status": "success",
            "inserted_id": inserted_id,
            "vitals_id": vitals_doc["vitals_id"],
            "patient_id": body.patient_id,
            "user_id": body.user_id
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating vitals: {str(e)}")


@app.get("/alerts/{patient_id}")
def get_patient_alerts(patient_id: str, limit: int = 50):
    """Get all alerts for a specific patient"""
    try:
        alerts = alert_db.get_patient_alerts(patient_id, limit)
        serialized_alerts = serialize_docs(alerts)
        return {
            "status": "success",
            "count": len(serialized_alerts),
            "patient_id": patient_id,
            "alerts": serialized_alerts
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching alerts: {str(e)}")


@app.get("/alerts/active/{user_id}")
def get_active_alerts(user_id: str):
    """Get all active alerts for a user"""
    try:
        alerts = alert_db.get_active_alerts(user_id)
        serialized_alerts = serialize_docs(alerts)
        return {
            "status": "success",
            "count": len(serialized_alerts),
            "user_id": user_id,
            "alerts": serialized_alerts
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching active alerts: {str(e)}")


@app.get("/alerts/critical")
def get_critical_alerts(user_id: Optional[str] = None):
    """Get all critical alerts, optionally filtered by user"""
    try:
        alerts = alert_db.get_critical_alerts(user_id)
        serialized_alerts = serialize_docs(alerts)
        return {
            "status": "success",
            "count": len(serialized_alerts),
            "alerts": serialized_alerts
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching critical alerts: {str(e)}")


@app.get("/statistics")
def get_statistics(user_id: Optional[str] = None):
    """Get alert statistics"""
    try:
        stats = alert_db.get_statistics(user_id)
        return {
            "status": "success",
            "statistics": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching statistics: {str(e)}")


# ===========================
# VITALS ENDPOINTS
# ===========================

@app.get("/vitals/patient/{patient_id}")
def get_patient_vitals(patient_id: str, limit: int = 10):
    """
    Get vitals records for a patient from database
    
    Args:
        patient_id: Patient ID (ObjectId as string)
        limit: Number of records to return (default: 10, max: 100)
    
    Returns:
        List of vitals records
    """
    try:
        if limit > 100:
            limit = 100
        
        vitals = vitals_db.get_patient_vitals(patient_id, limit=limit)
        
        # Convert ObjectId to string for JSON serialization
        for vital in vitals:
            vital['_id'] = str(vital.get('_id', ''))
            vital['patient_id'] = str(vital.get('patient_id', ''))
        
        return {
            "status": "success",
            "patient_id": patient_id,
            "count": len(vitals),
            "data": vitals
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching vitals: {str(e)}")


@app.get("/vitals/user/{user_id}")
def get_user_vitals(user_id: str, limit: int = 10):
    """
    Get vitals records for a user from database
    
    Args:
        user_id: User ID
        limit: Number of records to return (default: 10, max: 100)
    
    Returns:
        List of vitals records
    """
    try:
        if limit > 100:
            limit = 100
        
        vitals = vitals_db.get_user_vitals(user_id, limit=limit)
        
        # Convert ObjectId to string for JSON serialization
        for vital in vitals:
            vital['_id'] = str(vital.get('_id', ''))
            vital['patient_id'] = str(vital.get('patient_id', ''))
        
        return {
            "status": "success",
            "user_id": user_id,
            "count": len(vitals),
            "data": vitals
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching vitals: {str(e)}")


@app.get("/vitals/latest/{user_id}")
def get_latest_vitals(user_id: str, limit: int = 5):
    """
    Get latest vitals records for a user
    
    Args:
        user_id: User ID
        limit: Number of latest records (default: 5, max: 20)
    
    Returns:
        List of latest vitals records
    """
    try:
        if limit > 20:
            limit = 20
        
        vitals = vitals_db.get_latest_vitals(user_id, limit=limit)
        
        # Convert ObjectId to string for JSON serialization
        for vital in vitals:
            vital['_id'] = str(vital.get('_id', ''))
            vital['patient_id'] = str(vital.get('patient_id', ''))
        
        return {
            "status": "success",
            "user_id": user_id,
            "count": len(vitals),
            "data": vitals
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching latest vitals: {str(e)}")


@app.get("/vitals/abnormal/{patient_id}")
def get_abnormal_vitals(patient_id: str, limit: int = 20):
    """
    Get abnormal vitals for a patient
    
    Args:
        patient_id: Patient ID
        limit: Number of records to return (default: 20, max: 100)
    
    Returns:
        List of abnormal vitals records
    """
    try:
        if limit > 100:
            limit = 100
        
        vitals = vitals_db.get_abnormal_vitals(patient_id, limit=limit)
        
        # Convert ObjectId to string for JSON serialization
        for vital in vitals:
            vital['_id'] = str(vital.get('_id', ''))
            vital['patient_id'] = str(vital.get('patient_id', ''))
        
        return {
            "status": "success",
            "patient_id": patient_id,
            "count": len(vitals),
            "data": vitals
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching abnormal vitals: {str(e)}")


@app.get("/vitals/stats/{patient_id}")
def get_vitals_statistics(patient_id: str):
    """
    Get vitals statistics for a patient
    
    Args:
        patient_id: Patient ID
    
    Returns:
        Statistics including averages and counts
    """
    try:
        stats = vitals_db.get_vitals_statistics(patient_id)
        
        return {
            "status": "success",
            "patient_id": patient_id,
            "statistics": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching statistics: {str(e)}")


# ===========================
# RISK ASSESSMENT FROM DATABASE
# ===========================

@app.post("/assess-risk-from-db")
def assess_risk_from_database(user_id: str, patient_id: str, limit: int = 10):
    """
    Fetch vitals from database and perform risk assessment
    
    Args:
        user_id: User ID
        patient_id: Patient ID (ObjectId as string)
        limit: Number of vitals records to fetch (default: 10)
    
    Returns:
        Risk assessment result with alert creation option
    """
    try:
        # Fetch vitals from database
        vitals_records = vitals_db.get_patient_vitals(patient_id, limit=limit)
        
        if not vitals_records:
            raise HTTPException(status_code=404, detail=f"No vitals found for patient {patient_id}")
        
        # Convert MongoDB vitals to VitalRecord objects
        vital_records = []
        for v in vitals_records:
            try:
                timestamp = v.get('recorded_at', datetime.now())
                if isinstance(timestamp, str):
                    timestamp = datetime.fromisoformat(timestamp)
                
                vital = VitalRecord(
                    timestamp=timestamp,
                    sbp=int(v.get('blood_pressure', {}).get('systolic', 120)),
                    dbp=int(v.get('blood_pressure', {}).get('diastolic', 80)),
                    hr=int(v.get('heart_rate', {}).get('value', 75)),
                    spo2=int(v.get('oxygen_saturation', {}).get('value', 98)),
                    sugar=int(v.get('blood_sugar', {}).get('value', 100))
                )
                vital_records.append(vital)
            except Exception as e:
                print(f"Warning: Could not convert vital record: {str(e)}")
                continue
        
        if not vital_records:
            raise HTTPException(status_code=400, detail="Could not convert vitals to usable format")
        
        # Create patient profile with generic data (can be enhanced with real profile)
        patient_profile = PatientProfile(
            patient_id=patient_id,
            age=45,  # Default age
            diabetes=False,
            hypertension=False,
            heart_disease=False,
            respiratory_disease=False
        )
        
        # Perform risk assessment
        try:
            result = pipeline.process(patient_profile, vital_records)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Risk assessment failed: {str(e)}")
        
        return {
            "status": "success",
            "user_id": user_id,
            "patient_id": patient_id,
            "vitals_processed": len(vital_records),
            "assessment": result.to_dict()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")



    # Run the server
    print("=" * 60)
    print("Starting Patient Risk Assessment API Server")
    print("=" * 60)
    print("Server will run at: http://127.0.0.1:8000")
    print("API Documentation: http://127.0.0.1:8000/docs")
    print("\nMongoDB Atlas Connection:")
    print("Database: medtech_alerts")
    print("Collection: alerts")
    print("=" * 60)
    
    try:
        # Test database connection
        alert_db.client.server_info()
        print("✓ MongoDB Connected Successfully")
        
        # Show stats
        stats = alert_db.get_statistics()
        print(f"\nCurrent Database Stats:")
        print(f"  Total Alerts: {stats['total']}")
        print(f"  Active: {stats['active']}")
        print(f"  Critical: {stats['critical']}")
        print("=" * 60)
    except Exception as e:
        print(f"✗ MongoDB Connection Failed: {e}")
        print("=" * 60)
    
    uvicorn.run(app, host="0.0.0.0", port=8000)
