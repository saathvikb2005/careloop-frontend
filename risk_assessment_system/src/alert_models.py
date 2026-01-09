"""
Alert System Models - Python/MongoDB Integration
Compatible with existing MongoDB Alert Schema
"""

from dataclasses import dataclass, field
from typing import List, Dict, Optional
from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field


# =========================
# ENUMS
# =========================

class AlertType(str, Enum):
    VITAL_ABNORMAL = "vital_abnormal"
    MEDICATION_MISSED = "medication_missed"
    EMERGENCY_ACTIVATED = "emergency_activated"
    FALL_DETECTED = "fall_detected"
    PANIC_BUTTON = "panic_button"
    VITALS_NOT_RECORDED = "vitals_not_recorded"
    HEART_RATE_HIGH = "heart_rate_high"
    HEART_RATE_LOW = "heart_rate_low"
    BLOOD_PRESSURE_HIGH = "blood_pressure_high"
    BLOOD_PRESSURE_LOW = "blood_pressure_low"
    BLOOD_SUGAR_HIGH = "blood_sugar_high"
    BLOOD_SUGAR_LOW = "blood_sugar_low"
    TEMPERATURE_HIGH = "temperature_high"
    SYSTEM_NOTIFICATION = "system_notification"
    CAREGIVER_REQUEST = "caregiver_request"
    APPOINTMENT_REMINDER = "appointment_reminder"


class Severity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class AlertStatus(str, Enum):
    ACTIVE = "active"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"
    DISMISSED = "dismissed"


class ActionType(str, Enum):
    EMERGENCY_SERVICES_CONTACTED = "emergency_services_contacted"
    CAREGIVER_NOTIFIED = "caregiver_notified"
    MEDICATION_REMINDER_SENT = "medication_reminder_sent"
    DOCTOR_NOTIFICATION_SENT = "doctor_notification_sent"
    AMBULANCE_DISPATCHED = "ambulance_dispatched"
    FAMILY_CONTACTED = "family_contacted"
    ALERT_ESCALATED = "alert_escalated"


class NotificationMethod(str, Enum):
    EMAIL = "email"
    SMS = "sms"
    PUSH = "push"
    IN_APP = "in_app"
    PHONE_CALL = "phone_call"


class SourceType(str, Enum):
    FITBIT = "fitbit"
    MANUAL_ENTRY = "manual_entry"
    SYSTEM = "system"
    CAREGIVER = "caregiver"
    EMERGENCY_BUTTON = "emergency_button"
    MOBILE_APP = "mobile_app"


# =========================
# PYDANTIC MODELS (API)
# =========================

class VitalsData(BaseModel):
    """Vitals data within alert"""
    heart_rate: Optional[int] = None
    systolic_pressure: Optional[int] = None
    diastolic_pressure: Optional[int] = None
    blood_sugar: Optional[int] = None
    temperature: Optional[float] = None
    oxygen_saturation: Optional[int] = None
    weight: Optional[float] = None
    recorded_at: Optional[str] = None


class Thresholds(BaseModel):
    """Alert thresholds"""
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    target_range: Optional[Dict[str, float]] = None


class Location(BaseModel):
    """Location data for emergency alerts"""
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address: Optional[str] = None
    accuracy: Optional[float] = None
    timestamp: Optional[str] = None


class ActionTaken(BaseModel):
    """Action taken on alert"""
    action: ActionType
    taken_by: Dict[str, str]
    taken_at: str = Field(default_factory=lambda: datetime.now().isoformat())
    details: Optional[str] = None


class NotificationSent(BaseModel):
    """Notification record"""
    recipient_type: str = Field(..., description="patient, caregiver, doctor, emergency_contact")
    recipient_id: Optional[str] = None
    recipient_email: Optional[str] = None
    recipient_phone: Optional[str] = None
    notification_method: NotificationMethod
    sent_at: str = Field(default_factory=lambda: datetime.now().isoformat())
    delivery_status: str = "pending"
    error_message: Optional[str] = None


class AlertCreate(BaseModel):
    """Model for creating new alerts"""
    user_id: str
    patient_id: str
    alert_type: AlertType
    severity: Severity
    title: str = Field(..., max_length=100)
    message: str = Field(..., max_length=500)
    description: Optional[str] = None
    vitals_data: Optional[VitalsData] = None
    thresholds: Optional[Thresholds] = None
    location: Optional[Location] = None
    source: SourceType = SourceType.SYSTEM
    tags: List[str] = []
    priority: int = Field(default=5, ge=1, le=10)


class AlertDocument(BaseModel):
    """Complete alert document matching MongoDB schema"""
    alert_id: str
    user_id: str
    patient_id: str
    alert_type: AlertType
    severity: Severity
    title: str
    message: str
    description: Optional[str] = None
    status: AlertStatus = AlertStatus.ACTIVE
    vitals_data: Optional[VitalsData] = None
    thresholds: Optional[Thresholds] = None
    location: Optional[Location] = None
    actions_taken: List[ActionTaken] = []
    notifications_sent: List[NotificationSent] = []
    emergency_id: Optional[str] = None
    auto_resolve_at: Optional[str] = None
    auto_resolved: bool = False
    acknowledged_by: Optional[Dict[str, str]] = None
    acknowledged_at: Optional[str] = None
    acknowledgment_note: Optional[str] = None
    resolved_by: Optional[Dict[str, str]] = None
    resolved_at: Optional[str] = None
    resolution_note: Optional[str] = None
    priority: int = 5
    escalation_level: int = 0
    escalated_at: List[str] = []
    source: SourceType = SourceType.SYSTEM
    device_info: Optional[Dict[str, str]] = None
    tags: List[str] = []
    context: Optional[Dict[str, str]] = None
    created_at: str = Field(default_factory=lambda: datetime.now().isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now().isoformat())

    class Config:
        json_schema_extra = {
            "example": {
                "alert_id": "alert_1736424000_abc123xyz",
                "user_id": "user_001",
                "patient_id": "P001",
                "alert_type": "blood_pressure_high",
                "severity": "high",
                "title": "High Blood Pressure Detected",
                "message": "Patient's blood pressure is 150/95 mmHg, exceeding safe thresholds",
                "status": "active",
                "priority": 7,
                "source": "system"
            }
        }


class AlertResponse(BaseModel):
    """API response for alert operations"""
    status: str = "success"
    alert: AlertDocument


class AlertListResponse(BaseModel):
    """API response for listing alerts"""
    status: str = "success"
    count: int
    alerts: List[AlertDocument]


# =========================
# ALERT GENERATOR
# =========================

class AlertGenerator:
    """Generate alerts based on risk assessment and vitals"""
    
    @staticmethod
    def generate_alert_id() -> str:
        """Generate unique alert ID"""
        import random
        import string
        timestamp = int(datetime.now().timestamp() * 1000)
        random_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=9))
        return f"alert_{timestamp}_{random_str}"
    
    @staticmethod
    def map_risk_to_severity(risk_percentage: int) -> Severity:
        """Map risk percentage to alert severity"""
        if risk_percentage <= 10:
            return Severity.LOW
        elif risk_percentage <= 40:
            return Severity.MEDIUM
        elif risk_percentage <= 70:
            return Severity.HIGH
        else:
            return Severity.CRITICAL
    
    @staticmethod
    def determine_alert_type(vitals_data: Dict, risk_factors: List[str]) -> AlertType:
        """Determine specific alert type based on vitals"""
        # Check for specific vital abnormalities
        if vitals_data.get('systolic_pressure', 0) > 140:
            return AlertType.BLOOD_PRESSURE_HIGH
        elif vitals_data.get('systolic_pressure', 0) < 90:
            return AlertType.BLOOD_PRESSURE_LOW
        elif vitals_data.get('heart_rate', 0) > 100:
            return AlertType.HEART_RATE_HIGH
        elif vitals_data.get('heart_rate', 0) < 50:
            return AlertType.HEART_RATE_LOW
        elif vitals_data.get('blood_sugar', 0) > 180:
            return AlertType.BLOOD_SUGAR_HIGH
        elif vitals_data.get('blood_sugar', 0) < 70:
            return AlertType.BLOOD_SUGAR_LOW
        else:
            return AlertType.VITAL_ABNORMAL
    
    @staticmethod
    def create_from_risk_assessment(
        patient_id: str,
        user_id: str,
        risk_data: Dict,
        vital_record: Dict
    ) -> AlertCreate:
        """
        Create alert from risk assessment output
        
        Args:
            patient_id: Patient identifier
            user_id: User identifier
            risk_data: Risk assessment output
            vital_record: Latest vital signs
        
        Returns:
            AlertCreate object ready for MongoDB insertion
        """
        risk_percentage = risk_data.get('risk_percentage', 0)
        risk_level = risk_data.get('risk_level', 'LOW')
        recommended_action = risk_data.get('recommended_action', 'No action')
        
        # Map risk to severity
        severity = AlertGenerator.map_risk_to_severity(risk_percentage)
        
        # Create vitals data
        vitals_data = VitalsData(
            heart_rate=vital_record.get('hr'),
            systolic_pressure=vital_record.get('sbp'),
            diastolic_pressure=vital_record.get('dbp'),
            blood_sugar=vital_record.get('sugar'),
            oxygen_saturation=vital_record.get('spo2'),
            recorded_at=vital_record.get('timestamp', datetime.now().isoformat())
        )
        
        # Determine alert type
        alert_type = AlertGenerator.determine_alert_type(
            {
                'systolic_pressure': vital_record.get('sbp'),
                'heart_rate': vital_record.get('hr'),
                'blood_sugar': vital_record.get('sugar')
            },
            risk_data.get('reasons', [])
        )
        
        # Generate title and message
        title = f"{risk_level} Risk Alert - {alert_type.value.replace('_', ' ').title()}"
        
        reasons = risk_data.get('reasons', [])
        message = f"Risk Score: {risk_percentage}%. "
        if reasons:
            message += f"Reasons: {', '.join(reasons[:2])}. "
        message += f"Action: {recommended_action}"
        
        # Set thresholds
        thresholds = Thresholds(
            min_value=90 if alert_type == AlertType.BLOOD_PRESSURE_LOW else None,
            max_value=140 if alert_type == AlertType.BLOOD_PRESSURE_HIGH else None,
            target_range={"min": 90, "max": 140} if "pressure" in alert_type.value else None
        )
        
        # Priority based on risk
        priority = min(10, max(1, risk_percentage // 10))
        
        return AlertCreate(
            user_id=user_id,
            patient_id=patient_id,
            alert_type=alert_type,
            severity=severity,
            title=title,
            message=message,
            description=f"Risk assessment triggered this alert. {recommended_action} is recommended.",
            vitals_data=vitals_data,
            thresholds=thresholds,
            source=SourceType.SYSTEM,
            tags=["risk_assessment", "automated", risk_level.lower()],
            priority=priority
        )
    
    @staticmethod
    def create_alert_document(alert_create: AlertCreate) -> AlertDocument:
        """Convert AlertCreate to full AlertDocument with defaults"""
        return AlertDocument(
            alert_id=AlertGenerator.generate_alert_id(),
            user_id=alert_create.user_id,
            patient_id=alert_create.patient_id,
            alert_type=alert_create.alert_type,
            severity=alert_create.severity,
            title=alert_create.title,
            message=alert_create.message,
            description=alert_create.description,
            vitals_data=alert_create.vitals_data,
            thresholds=alert_create.thresholds,
            location=alert_create.location,
            source=alert_create.source,
            tags=alert_create.tags,
            priority=alert_create.priority,
            status=AlertStatus.ACTIVE,
            escalation_level=0,
            auto_resolved=False
        )
