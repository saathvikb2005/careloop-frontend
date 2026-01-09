"""
Risk Assessment System Package
Patient vital monitoring and alert system integrated with MongoDB
"""

__version__ = "1.0.0"
__author__ = "MEDTECH"
__description__ = "Real-time patient risk assessment and alert management system"

from .alert_models import (
    AlertGenerator,
    AlertCreate,
    AlertDocument,
    AlertResponse,
    AlertListResponse,
    Severity,
    AlertType
)

from .alert_db import AlertDatabase

__all__ = [
    "AlertGenerator",
    "AlertCreate",
    "AlertDocument",
    "AlertResponse",
    "AlertListResponse",
    "Severity",
    "AlertType",
    "AlertDatabase"
]
