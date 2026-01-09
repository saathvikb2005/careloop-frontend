from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
import requests
import base64
import os
from dotenv import load_dotenv
from device_api import router as device_router

# Load environment variables
load_dotenv()

# --------------------
# App Initialization
# --------------------
app = FastAPI()

# Include device API routes
app.include_router(device_router)

# --------------------
# Environment Configuration
# --------------------
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

# --------------------
# CORS Configuration
# --------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server default
        "http://localhost:5174",  # Vite dev server alternate
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost:3000",  # Alternative React port
        FRONTEND_URL,  # From environment variable
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------
# Fitbit Credentials (HARDCODED – HACKATHON ONLY)
# --------------------
CLIENT_ID = "23TVXP"
CLIENT_SECRET = "e68a933be16b5a2588d862c37d755a22"
REDIRECT_URI = "http://localhost:8000/callback"

# --------------------
# In-memory Token Store
# --------------------
token_store = {}

# --------------------
# Test Route
# --------------------
@app.get("/test")
def test():
    return {"status": "backend working"}

# --------------------
# Fitbit Login Route
# --------------------
@app.get("/login")
def login():
    fitbit_auth_url = (
        "https://www.fitbit.com/oauth2/authorize"
        "?response_type=code"
        f"&client_id={CLIENT_ID}"
        "&scope="
        "profile%20"
        "activity%20"
        "heartrate%20"
        "sleep%20"
        "oxygen_saturation%20"
        "weight"
        f"&redirect_uri={REDIRECT_URI}"
    )
    return RedirectResponse(fitbit_auth_url)

# --------------------
# Fitbit Callback Route
# --------------------
@app.get("/callback")
def callback(code: str):
    """
    Handles Fitbit OAuth callback, exchanges code for tokens,
    and redirects user back to frontend
    """
    auth_header = base64.b64encode(
        f"{CLIENT_ID}:{CLIENT_SECRET}".encode()
    ).decode()

    response = requests.post(
        "https://api.fitbit.com/oauth2/token",
        headers={
            "Authorization": f"Basic {auth_header}",
            "Content-Type": "application/x-www-form-urlencoded"
        },
        data={
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": REDIRECT_URI
        }
    )

    if response.status_code != 200:
        # Redirect to frontend with error
        return RedirectResponse(
            url=f"{FRONTEND_URL}/add-vitals?fitbit_error=authentication_failed",
            status_code=302
        )

    # Store tokens
    token_store.update(response.json())
    
    # Redirect back to frontend AddVitals page with success message
    return RedirectResponse(
        url=f"{FRONTEND_URL}/add-vitals?fitbit_connected=true",
        status_code=302
    )

# --------------------
# Fetch Heart Rate Data
# --------------------
@app.get("/heartrate")
def get_heart_rate():
    if "access_token" not in token_store:
        raise HTTPException(
            status_code=401,
            detail="User not authenticated with Fitbit"
        )

    response = requests.get(
        "https://api.fitbit.com/1/user/-/activities/heart/date/today/1d.json",
        headers={
            "Authorization": f"Bearer {token_store['access_token']}"
        }
    )

    if response.status_code != 200:
        raise HTTPException(status_code=400, detail=response.text)

    return response.json()

# --------------------
# 👤 User Profile
# --------------------
@app.get("/profile")
def get_profile():
    if "access_token" not in token_store:
        raise HTTPException(status_code=401, detail="Not authenticated")

    response = requests.get(
        "https://api.fitbit.com/1/user/-/profile.json",
        headers={"Authorization": f"Bearer {token_store['access_token']}"}
    )
    return response.json()

# --------------------
# 🚶 Steps (Today)
# --------------------
@app.get("/steps")
def get_steps():
    if "access_token" not in token_store:
        raise HTTPException(status_code=401, detail="Not authenticated")

    response = requests.get(
        "https://api.fitbit.com/1/user/-/activities/steps/date/today/1d.json",
        headers={"Authorization": f"Bearer {token_store['access_token']}"}
    )
    return response.json()

# --------------------
# 🏃 Activity Summary (Steps, Distance, Floors, Calories)
# --------------------
@app.get("/activity")
def get_activity():
    if "access_token" not in token_store:
        raise HTTPException(status_code=401, detail="Not authenticated")

    response = requests.get(
        "https://api.fitbit.com/1/user/-/activities/date/today.json",
        headers={"Authorization": f"Bearer {token_store['access_token']}"}
    )
    return response.json()

# --------------------
# 😴 Sleep Data
# --------------------
@app.get("/sleep")
def get_sleep():
    if "access_token" not in token_store:
        raise HTTPException(status_code=401, detail="Not authenticated")

    response = requests.get(
        "https://api.fitbit.com/1.2/user/-/sleep/date/today.json",
        headers={"Authorization": f"Bearer {token_store['access_token']}"}
    )
    return response.json()

# --------------------
# 🩸 SpO₂ (Oxygen Saturation)
# --------------------
@app.get("/spo2")
def get_spo2():
    if "access_token" not in token_store:
        raise HTTPException(status_code=401, detail="Not authenticated")

    response = requests.get(
        "https://api.fitbit.com/1/user/-/spo2/date/today.json",
        headers={"Authorization": f"Bearer {token_store['access_token']}"}
    )
    return response.json()

# --------------------
# 🔥 Calories Burned
# --------------------
@app.get("/calories")
def get_calories():
    if "access_token" not in token_store:
        raise HTTPException(status_code=401, detail="Not authenticated")

    response = requests.get(
        "https://api.fitbit.com/1/user/-/activities/calories/date/today/1d.json",
        headers={"Authorization": f"Bearer {token_store['access_token']}"}
    )
    return response.json()

# --------------------
# 🔗 FRONTEND INTEGRATION ENDPOINTS
# --------------------

@app.get("/api/auth/status")
def check_auth_status():
    """Check if user is authenticated with Fitbit"""
    return {
        "authenticated": "access_token" in token_store,
        "hasToken": "access_token" in token_store
    }

@app.get("/api/vitals/fitbit")
def get_fitbit_vitals():
    """
    Get vitals from Fitbit in frontend-compatible format
    Returns: heartRate, spo2, timestamp, source
    """
    if "access_token" not in token_store:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated with Fitbit. Please login first."
        )
    
    from datetime import datetime, timedelta
    
    vitals = {
        "timestamp": datetime.now().isoformat(),
        "source": "fitbit"
    }
    
    # Get Heart Rate
    try:
        # Try to get resting heart rate first
        hr_response = requests.get(
            "https://api.fitbit.com/1/user/-/activities/heart/date/today/1d.json",
            headers={"Authorization": f"Bearer {token_store['access_token']}"}
        )
        if hr_response.status_code == 200:
            hr_data = hr_response.json()
            print(f"Heart rate response: {hr_data}")  # Debug log
            
            if "activities-heart" in hr_data and len(hr_data["activities-heart"]) > 0:
                heart_value = hr_data["activities-heart"][0].get("value", {})
                resting_hr = heart_value.get("restingHeartRate")
                
                if resting_hr:
                    vitals["heartRate"] = resting_hr
                else:
                    # If no resting heart rate, try to get intraday data
                    try:
                        intraday_response = requests.get(
                            "https://api.fitbit.com/1/user/-/activities/heart/date/today/1d/1min.json",
                            headers={"Authorization": f"Bearer {token_store['access_token']}"}
                        )
                        if intraday_response.status_code == 200:
                            intraday_data = intraday_response.json()
                            # Get the most recent heart rate value
                            if "activities-heart-intraday" in intraday_data:
                                dataset = intraday_data["activities-heart-intraday"].get("dataset", [])
                                if dataset:
                                    # Get last available heart rate
                                    vitals["heartRate"] = dataset[-1].get("value")
                    except Exception as e:
                        print(f"Error fetching intraday heart rate: {e}")
                        
                    # If still no heart rate, calculate from zones
                    if "heartRate" not in vitals:
                        zones = heart_value.get("heartRateZones", [])
                        if zones and len(zones) > 0:
                            # Use the min of the "Fat Burn" zone as an estimate (usually around resting)
                            for zone in zones:
                                if zone.get("name") == "Out of Range" and zone.get("max"):
                                    vitals["heartRate"] = zone.get("max") - 10  # Rough estimate
                                    break
    except Exception as e:
        print(f"Error fetching heart rate: {e}")
    
    # Get SpO2
    try:
        # Try today first
        spo2_response = requests.get(
            "https://api.fitbit.com/1/user/-/spo2/date/today.json",
            headers={"Authorization": f"Bearer {token_store['access_token']}"}
        )
        print(f"SpO2 response status: {spo2_response.status_code}")
        print(f"SpO2 response: {spo2_response.text}")  # Debug log
        
        if spo2_response.status_code == 200:
            spo2_data = spo2_response.json()
            if spo2_data and "value" in spo2_data:
                vitals["spo2"] = spo2_data["value"].get("avg")
        
        # If no data for today, try yesterday
        if "spo2" not in vitals or vitals.get("spo2") is None:
            yesterday = (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")
            spo2_response = requests.get(
                f"https://api.fitbit.com/1/user/-/spo2/date/{yesterday}.json",
                headers={"Authorization": f"Bearer {token_store['access_token']}"}
            )
            if spo2_response.status_code == 200:
                spo2_data = spo2_response.json()
                if spo2_data and "value" in spo2_data:
                    vitals["spo2"] = spo2_data["value"].get("avg")
                    vitals["spo2_note"] = "From yesterday (today's data not yet available)"
    except Exception as e:
        print(f"Error fetching SpO2: {e}")
    
    # Provide mock/fallback data if real data is not available
    if "heartRate" not in vitals or vitals.get("heartRate") is None:
        vitals["heartRate"] = 72  # Mock resting heart rate
        vitals["heartRate_note"] = "Mock data (Fitbit data not available)"
    
    if "spo2" not in vitals or vitals.get("spo2") is None:
        vitals["spo2"] = 97  # Mock SpO2
        vitals["spo2_note"] = "Mock data (Fitbit data not available)"
    
    return vitals

@app.get("/api/vitals/latest")
def get_latest_vitals():
    """
    Get latest vitals combining Fitbit data with mock data for missing values
    This endpoint provides a complete vitals object for the frontend
    """
    if "access_token" not in token_store:
        # Return mock data if not authenticated
        from datetime import datetime
        return {
            "vitals": {
                "systolic": 120,
                "diastolic": 80,
                "heartRate": 72,
                "spo2": 98,
                "bloodSugar": 110,
                "timestamp": datetime.now().isoformat()
            },
            "source": "mock",
            "message": "Using mock data. Connect Fitbit for real-time data."
        }
    
    # Get Fitbit data
    fitbit_vitals = get_fitbit_vitals()
    
    # Add manual entry placeholders for blood pressure and blood sugar
    from datetime import datetime
    return {
        "vitals": {
            "systolic": None,  # Must be entered manually
            "diastolic": None,  # Must be entered manually
            "heartRate": fitbit_vitals.get("heartRate"),
            "spo2": fitbit_vitals.get("spo2"),
            "bloodSugar": None,  # Must be entered manually
            "timestamp": datetime.now().isoformat()
        },
        "source": "hybrid",
        "message": "Heart rate and SpO2 from Fitbit. Please add blood pressure and blood sugar manually."
    }

