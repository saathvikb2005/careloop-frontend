"""
Mock Medical Device API
Simulates a smart blood pressure monitor and glucose meter
For hackathon demonstration purposes
"""

import random
from datetime import datetime
from fastapi import APIRouter, HTTPException

router = APIRouter()

# Simulated device data store (in real app, this would connect to actual devices)
device_data_store = {
    "last_reading": None,
    "device_connected": True
}

def generate_realistic_bp():
    """Generate realistic blood pressure readings"""
    scenarios = [
        {"systolic": 120, "diastolic": 80, "condition": "Normal"},
        {"systolic": 135, "diastolic": 85, "condition": "Slightly elevated"},
        {"systolic": 145, "diastolic": 95, "condition": "Stage 1 hypertension"},
        {"systolic": 110, "diastolic": 70, "condition": "Normal-low"},
        {"systolic": 160, "diastolic": 105, "condition": "Stage 2 hypertension"},
    ]
    
    # Pick a scenario and add slight randomness
    scenario = random.choice(scenarios)
    return {
        "systolic": scenario["systolic"] + random.randint(-5, 5),
        "diastolic": scenario["diastolic"] + random.randint(-3, 3),
        "condition": scenario["condition"]
    }

def generate_realistic_glucose():
    """Generate realistic blood sugar readings"""
    scenarios = [
        {"value": 95, "condition": "Normal fasting"},
        {"value": 110, "condition": "Normal"},
        {"value": 150, "condition": "Slightly elevated"},
        {"value": 180, "condition": "High (prediabetic range)"},
        {"value": 85, "condition": "Normal-low"},
        {"value": 220, "condition": "Very high (diabetic range)"},
    ]
    
    scenario = random.choice(scenarios)
    return {
        "value": scenario["value"] + random.randint(-5, 5),
        "condition": scenario["condition"]
    }

@router.get("/api/device/status")
def check_device_status():
    """Check if medical devices are connected"""
    return {
        "bp_monitor_connected": device_data_store["device_connected"],
        "glucose_meter_connected": device_data_store["device_connected"],
        "device_type": "Smart Medical Device Hub",
        "manufacturer": "HealthTech Demo",
        "last_sync": datetime.now().isoformat()
    }

@router.get("/api/device/vitals")
def get_device_vitals():
    """
    Get blood pressure and blood sugar from medical devices
    Simulates readings from:
    - Omron/Withings style BP monitor
    - Continuous glucose monitor or finger-stick meter
    """
    if not device_data_store["device_connected"]:
        raise HTTPException(
            status_code=503,
            detail="Medical devices not connected"
        )
    
    # Generate realistic readings
    bp_reading = generate_realistic_bp()
    glucose_reading = generate_realistic_glucose()
    
    vitals = {
        "bloodPressure": {
            "systolic": bp_reading["systolic"],
            "diastolic": bp_reading["diastolic"],
            "condition": bp_reading["condition"],
            "device": "Smart BP Monitor 3000"
        },
        "bloodSugar": {
            "value": glucose_reading["value"],
            "condition": glucose_reading["condition"],
            "device": "Glucose Meter Pro"
        },
        "timestamp": datetime.now().isoformat(),
        "source": "medical_devices",
        "note": "Mock data from simulated medical devices for demonstration"
    }
    
    # Store last reading
    device_data_store["last_reading"] = vitals
    
    return vitals

@router.post("/api/device/connect")
def connect_devices():
    """Simulate connecting to medical devices"""
    device_data_store["device_connected"] = True
    return {
        "success": True,
        "message": "Medical devices connected successfully",
        "devices": ["Smart BP Monitor 3000", "Glucose Meter Pro"]
    }

@router.post("/api/device/disconnect")
def disconnect_devices():
    """Simulate disconnecting medical devices"""
    device_data_store["device_connected"] = False
    return {
        "success": True,
        "message": "Medical devices disconnected"
    }

@router.get("/api/device/last-reading")
def get_last_reading():
    """Get the last stored reading from devices"""
    if device_data_store["last_reading"]:
        return device_data_store["last_reading"]
    else:
        raise HTTPException(
            status_code=404,
            detail="No previous readings available"
        )
