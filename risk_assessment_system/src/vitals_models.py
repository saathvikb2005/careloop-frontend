"""
Pydantic models for Vitals data matching Mongoose schema.
These models validate incoming vitals data and provide type hints.
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from enum import Enum
from datetime import datetime
from bson import ObjectId


class MealContext(str, Enum):
    """Meal timing for blood sugar readings"""
    FASTING = 'fasting'
    BEFORE_MEAL = 'before_meal'
    AFTER_MEAL = 'after_meal'
    BEDTIME = 'bedtime'
    RANDOM = 'random'


class TemperatureUnit(str, Enum):
    """Temperature measurement units"""
    CELSIUS = 'celsius'
    FAHRENHEIT = 'fahrenheit'


class TemperatureLocation(str, Enum):
    """Where temperature was measured"""
    ORAL = 'oral'
    AXILLARY = 'axillary'
    RECTAL = 'rectal'
    TEMPORAL = 'temporal'
    EAR = 'ear'


class WeightUnit(str, Enum):
    """Weight measurement units"""
    KG = 'kg'
    LBS = 'lbs'


class HeightUnit(str, Enum):
    """Height measurement units"""
    CM = 'cm'
    FT_IN = 'ft/in'


class BloodSugarUnit(str, Enum):
    """Blood sugar units"""
    MG_DL = 'mg/dL'
    MMOL_L = 'mmol/L'


class VitalsSource(str, Enum):
    """Data source for vitals"""
    FITBIT = 'fitbit'
    MANUAL_ENTRY = 'manual_entry'
    APPLE_HEALTH = 'apple_health'
    GOOGLE_FIT = 'google_fit'
    HOSPITAL_DEVICE = 'hospital_device'
    HOME_DEVICE = 'home_device'
    SMARTWATCH = 'smartwatch'
    BLOOD_PRESSURE_MONITOR = 'blood_pressure_monitor'
    GLUCOSE_METER = 'glucose_meter'
    THERMOMETER = 'thermometer'
    PULSE_OXIMETER = 'pulse_oximeter'
    SCALE = 'scale'


class Accuracy(str, Enum):
    """Data accuracy level"""
    HIGH = 'high'
    MEDIUM = 'medium'
    LOW = 'low'
    ESTIMATED = 'estimated'


class LocationSetting(str, Enum):
    """Location where measurement was taken"""
    HOME = 'home'
    CLINIC = 'clinic'
    HOSPITAL = 'hospital'
    GYM = 'gym'
    WORK = 'work'
    OTHER = 'other'


class Activity(str, Enum):
    """Patient activity at time of measurement"""
    RESTING = 'resting'
    POST_EXERCISE = 'post_exercise'
    POST_MEAL = 'post_meal'
    STRESSED = 'stressed'
    SLEEPING = 'sleeping'
    NORMAL_ACTIVITY = 'normal_activity'


class EntryMethod(str, Enum):
    """How the data was entered"""
    MANUAL = 'manual'
    AUTOMATIC = 'automatic'
    IMPORTED = 'imported'
    SYNCED = 'synced'


class TrendComparison(str, Enum):
    """Comparison to previous readings"""
    IMPROVED = 'improved'
    STABLE = 'stable'
    WORSENED = 'worsened'
    INSUFFICIENT_DATA = 'insufficient_data'


class TrendDirection(str, Enum):
    """Direction of vital trend"""
    INCREASING = 'increasing'
    DECREASING = 'decreasing'
    STABLE = 'stable'
    FLUCTUATING = 'fluctuating'


# ============== Nested Models ==============

class HeartRateData(BaseModel):
    """Heart rate measurement"""
    value: float
    unit: str = Field(default='bpm')
    measured_at: Optional[datetime] = None


class BloodPressureData(BaseModel):
    """Blood pressure measurement"""
    systolic: Optional[float] = None
    diastolic: Optional[float] = None
    unit: str = Field(default='mmHg')
    measured_at: Optional[datetime] = None


class BloodSugarData(BaseModel):
    """Blood sugar measurement"""
    value: Optional[float] = None
    unit: BloodSugarUnit = Field(default=BloodSugarUnit.MG_DL)
    meal_context: MealContext = Field(default=MealContext.RANDOM)
    measured_at: Optional[datetime] = None


class TemperatureData(BaseModel):
    """Temperature measurement"""
    value: Optional[float] = None
    unit: TemperatureUnit = Field(default=TemperatureUnit.CELSIUS)
    location: TemperatureLocation = Field(default=TemperatureLocation.ORAL)
    measured_at: Optional[datetime] = None


class OxygenSaturationData(BaseModel):
    """Oxygen saturation measurement"""
    value: Optional[float] = None
    unit: str = Field(default='%')
    measured_at: Optional[datetime] = None


class RespiratoryRateData(BaseModel):
    """Respiratory rate measurement"""
    value: Optional[float] = None
    unit: str = Field(default='breaths/min')
    measured_at: Optional[datetime] = None


class WeightData(BaseModel):
    """Weight measurement"""
    value: Optional[float] = None
    unit: WeightUnit = Field(default=WeightUnit.KG)
    measured_at: Optional[datetime] = None


class HeightData(BaseModel):
    """Height measurement"""
    value: Optional[float] = None
    unit: HeightUnit = Field(default=HeightUnit.CM)
    measured_at: Optional[datetime] = None


class DeviceInfo(BaseModel):
    """Device information"""
    device_type: Optional[str] = None
    device_model: Optional[str] = None
    device_id: Optional[str] = None
    app_version: Optional[str] = None
    sync_timestamp: Optional[datetime] = None
    battery_level: Optional[int] = None


class LocationContext(BaseModel):
    """Location and activity context"""
    setting: Optional[LocationSetting] = None
    activity: Optional[Activity] = None


class ReferenceRanges(BaseModel):
    """Patient-specific reference ranges"""
    heart_rate: Optional[Dict[str, float]] = None
    systolic_bp: Optional[Dict[str, float]] = None
    diastolic_bp: Optional[Dict[str, float]] = None
    blood_sugar: Optional[Dict[str, float]] = None
    temperature: Optional[Dict[str, float]] = None
    oxygen_saturation: Optional[Dict[str, float]] = None


class TrendData(BaseModel):
    """Trend analysis data"""
    compared_to_previous: Optional[TrendComparison] = None
    trend_direction: Optional[TrendDirection] = None
    variance_from_baseline: Optional[float] = None


class Flags(BaseModel):
    """Alert flags"""
    abnormal: bool = Field(default=False)
    critical: bool = Field(default=False)
    requires_attention: bool = Field(default=False)
    verified: bool = Field(default=False)


class ExternalSystemSync(BaseModel):
    """Sync status with external systems"""
    system_name: str
    synced: bool
    last_sync: Optional[datetime] = None
    sync_error: Optional[str] = None


class FitbitSync(BaseModel):
    """Fitbit sync status"""
    synced: bool = False
    last_sync: Optional[datetime] = None
    sync_error: Optional[str] = None


class SyncStatus(BaseModel):
    """Sync status for external systems"""
    fitbit: Optional[FitbitSync] = None
    external_systems: Optional[List[ExternalSystemSync]] = None


class EnteredBy(BaseModel):
    """User who entered the data"""
    user_id: str
    name: Optional[str] = None
    role: Optional[str] = None
    entry_method: EntryMethod = Field(default=EntryMethod.MANUAL)


class ValidatedBy(BaseModel):
    """User who validated the data"""
    user_id: str
    name: Optional[str] = None
    role: Optional[str] = None


class Validation(BaseModel):
    """Data validation information"""
    validated: bool = Field(default=False)
    validated_by: Optional[ValidatedBy] = None
    validated_at: Optional[datetime] = None
    validation_notes: Optional[str] = None


# ============== Main Models ==============

class VitalsCreate(BaseModel):
    """Request model for creating vitals"""
    user_id: str
    patient_id: str
    heart_rate: Optional[HeartRateData] = None
    blood_pressure: Optional[BloodPressureData] = None
    blood_sugar: Optional[BloodSugarData] = None
    temperature: Optional[TemperatureData] = None
    oxygen_saturation: Optional[OxygenSaturationData] = None
    respiratory_rate: Optional[RespiratoryRateData] = None
    weight: Optional[WeightData] = None
    height: Optional[HeightData] = None
    source: VitalsSource
    device_info: Optional[DeviceInfo] = None
    accuracy: Accuracy = Field(default=Accuracy.MEDIUM)
    confidence_score: float = Field(default=0.8, ge=0, le=1)
    location_context: Optional[LocationContext] = None
    notes: Optional[str] = None
    symptoms: Optional[List[str]] = None
    medication_taken: Optional[bool] = None
    recorded_at: Optional[datetime] = None
    entered_by: Optional[EnteredBy] = None


class VitalsResponse(BaseModel):
    """Response model for vitals"""
    vitals_id: str
    user_id: str
    patient_id: str
    recorded_at: datetime
    heart_rate: Optional[HeartRateData] = None
    blood_pressure: Optional[BloodPressureData] = None
    blood_sugar: Optional[BloodSugarData] = None
    temperature: Optional[TemperatureData] = None
    oxygen_saturation: Optional[OxygenSaturationData] = None
    respiratory_rate: Optional[RespiratoryRateData] = None
    weight: Optional[WeightData] = None
    height: Optional[HeightData] = None
    bmi: Optional[float] = None
    pulse_pressure: Optional[float] = None
    mean_arterial_pressure: Optional[float] = None
    source: VitalsSource
    flags: Flags
    processed: bool = False
    accuracy: Accuracy
    confidence_score: float
    location_context: Optional[LocationContext] = None
    notes: Optional[str] = None
    symptoms: Optional[List[str]] = None
    medication_taken: Optional[bool] = None
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class VitalsQuery(BaseModel):
    """Request model for querying vitals"""
    user_id: str
    limit: int = Field(default=10, ge=1, le=100)
    skip: int = Field(default=0, ge=0)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    source: Optional[VitalsSource] = None
    only_abnormal: bool = False
    only_critical: bool = False


class VitalsSummary(BaseModel):
    """Summary of vital signs"""
    heart_rate: Optional[str] = None
    blood_pressure: Optional[str] = None
    blood_sugar: Optional[str] = None
    temperature: Optional[str] = None
    oxygen_saturation: Optional[str] = None
    weight: Optional[str] = None
    bmi: Optional[float] = None


class VitalsStats(BaseModel):
    """Statistics about vitals"""
    total_readings: int
    abnormal_count: int
    critical_count: int
    normal_count: int
    average_heart_rate: Optional[float] = None
    average_systolic_bp: Optional[float] = None
    average_diastolic_bp: Optional[float] = None
    average_blood_sugar: Optional[float] = None
    date_range: Dict[str, datetime]
