"""
Configuration settings for Risk Assessment System
"""

import os
from typing import Optional

# MongoDB Configuration
MONGODB_URI = os.getenv(
    "MONGODB_URI",
    "mongodb+srv://bachalisaathvik_db_user:x9Pb7uGe0IYsd7pk@cluster0.orfnec4.mongodb.net/careloop?retryWrites=true&w=majority&appName=Cluster0"
)

MONGODB_DATABASE_NAME = os.getenv("MONGODB_DATABASE_NAME", "careloop")

MONGODB_COLLECTION_NAME = os.getenv("MONGODB_COLLECTION_NAME", "alerts")

# FastAPI Configuration
API_TITLE = "Patient Risk Assessment API"
API_DESCRIPTION = "Real-time patient risk scoring system based on vitals and medical history"
API_VERSION = "1.0.0"

# Server Configuration
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", 8000))
DEBUG = os.getenv("DEBUG", "False").lower() == "true"

# Risk Assessment Thresholds
RISK_THRESHOLD_LOW = 10
RISK_THRESHOLD_MEDIUM = 40
RISK_THRESHOLD_HIGH = 70

# Alert Auto-Creation Threshold
ALERT_CREATION_THRESHOLD = 25

# Auto-Resolution Hours
AUTO_RESOLVE_HOURS = {
    'vitals_not_recorded': 24,
    'medication_missed': 12,
    'appointment_reminder': 2
}

# Logging Configuration
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"

# Request/Response Configuration
MAX_VITALS_PER_REQUEST = 100
MAX_ALERT_BATCH_SIZE = 1000

# Feature Engineering
BP_TREND_THRESHOLD = 5  # mmHg
HR_VARIANCE_THRESHOLD = 10
SPO2_DROP_THRESHOLD = 94
SUGAR_SPIKE_THRESHOLD = 180

# Risk Scoring Weights
CURRENT_RISK_WEIGHT = 0.5
TREND_RISK_WEIGHT = 0.3
HISTORY_RISK_WEIGHT = 0.2

# Health Check Interval (seconds)
HEALTH_CHECK_INTERVAL = 300

print(f"""
+================================================+
|   Risk Assessment System - Configuration      |
+================================================+
| Database: {MONGODB_DATABASE_NAME:<30} |
| Host: {HOST:<35} |
| Port: {PORT:<35} |
| Debug: {str(DEBUG):<34} |
| Alert Threshold: >{ALERT_CREATION_THRESHOLD}%{"":<23} |
+================================================+
""")
