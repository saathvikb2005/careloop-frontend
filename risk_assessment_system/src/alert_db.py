"""
MongoDB Database Integration for Alert System
Connects to MongoDB and provides CRUD operations for alerts
"""

from pymongo import MongoClient, ASCENDING, DESCENDING
from datetime import datetime
from typing import List, Optional, Dict
from .alert_models import AlertDocument, AlertStatus, Severity


class AlertDatabase:
    """MongoDB database handler for alerts"""
    
    def __init__(self, connection_string: str = None, db_name: str = None):
        """
        Initialize MongoDB connection
        
        Args:
            connection_string: MongoDB connection URI
            db_name: Database name
        """
        # Use provided credentials or default to Atlas connection
        if connection_string is None:
            connection_string = "mongodb+srv://bachalisaathvik_db_user:x9Pb7uGe0IYsd7pk@cluster0.orfnec4.mongodb.net/?appName=Cluster0"
        
        if db_name is None:
            db_name = "medtech_alerts"
        
        self.client = MongoClient(connection_string)
        self.db = self.client[db_name]
        self.alerts = self.db.alerts
        self._create_indexes()
    
    def _create_indexes(self):
        """Create indexes matching the Mongoose schema"""
        self.alerts.create_index([("user_id", ASCENDING), ("created_at", DESCENDING)])
        self.alerts.create_index([("alert_type", ASCENDING), ("severity", ASCENDING)])
        self.alerts.create_index([("status", ASCENDING)])
        self.alerts.create_index([("patient_id", ASCENDING), ("created_at", DESCENDING)])
        self.alerts.create_index([("severity", ASCENDING), ("status", ASCENDING)])
        self.alerts.create_index([("auto_resolve_at", ASCENDING)])
        self.alerts.create_index([("escalation_level", ASCENDING), ("created_at", DESCENDING)])
        self.alerts.create_index([("alert_id", ASCENDING)], unique=True)
    
    def create_alert(self, alert: AlertDocument) -> str:
        """
        Insert new alert into database
        
        Args:
            alert: AlertDocument to insert
        
        Returns:
            Inserted alert_id
        """
        alert_dict = alert.dict()
        result = self.alerts.insert_one(alert_dict)
        return alert.alert_id
    
    def get_alert(self, alert_id: str) -> Optional[Dict]:
        """Get alert by ID"""
        return self.alerts.find_one({"alert_id": alert_id})
    
    def get_active_alerts(self, user_id: str) -> List[Dict]:
        """Get all active alerts for a user"""
        return list(self.alerts.find({
            "user_id": user_id,
            "status": {"$in": ["active", "acknowledged"]}
        }).sort("created_at", DESCENDING))
    
    def get_critical_alerts(self, user_id: str = None) -> List[Dict]:
        """Get all critical alerts, optionally filtered by user"""
        query = {
            "severity": "critical",
            "status": {"$in": ["active", "acknowledged"]}
        }
        if user_id:
            query["user_id"] = user_id
        
        return list(self.alerts.find(query).sort("created_at", DESCENDING))
    
    def get_patient_alerts(self, patient_id: str, limit: int = 50) -> List[Dict]:
        """Get recent alerts for a patient"""
        return list(self.alerts.find({
            "patient_id": patient_id
        }).sort("created_at", DESCENDING).limit(limit))
    
    def update_alert_status(self, alert_id: str, status: str, updated_by: Dict = None, note: str = None) -> bool:
        """Update alert status"""
        update_data = {
            "status": status,
            "updated_at": datetime.now().isoformat()
        }
        
        if status == "acknowledged" and updated_by:
            update_data["acknowledged_by"] = updated_by
            update_data["acknowledged_at"] = datetime.now().isoformat()
            if note:
                update_data["acknowledgment_note"] = note
        
        elif status == "resolved" and updated_by:
            update_data["resolved_by"] = updated_by
            update_data["resolved_at"] = datetime.now().isoformat()
            if note:
                update_data["resolution_note"] = note
        
        result = self.alerts.update_one(
            {"alert_id": alert_id},
            {"$set": update_data}
        )
        
        return result.modified_count > 0
    
    def escalate_alert(self, alert_id: str) -> bool:
        """Escalate alert (increase escalation level)"""
        result = self.alerts.update_one(
            {"alert_id": alert_id, "escalation_level": {"$lt": 3}},
            {
                "$inc": {"escalation_level": 1, "priority": 2},
                "$push": {"escalated_at": datetime.now().isoformat()},
                "$set": {"updated_at": datetime.now().isoformat()}
            }
        )
        
        return result.modified_count > 0
    
    def add_notification(self, alert_id: str, notification: Dict) -> bool:
        """Add notification record to alert"""
        notification["sent_at"] = datetime.now().isoformat()
        
        result = self.alerts.update_one(
            {"alert_id": alert_id},
            {
                "$push": {"notifications_sent": notification},
                "$set": {"updated_at": datetime.now().isoformat()}
            }
        )
        
        return result.modified_count > 0
    
    def add_action(self, alert_id: str, action: Dict) -> bool:
        """Add action taken record to alert"""
        action["taken_at"] = datetime.now().isoformat()
        
        result = self.alerts.update_one(
            {"alert_id": alert_id},
            {
                "$push": {"actions_taken": action},
                "$set": {"updated_at": datetime.now().isoformat()}
            }
        )
        
        return result.modified_count > 0
    
    def get_alerts_by_severity(self, severity: str, user_id: str = None, limit: int = 100) -> List[Dict]:
        """Get alerts filtered by severity"""
        query = {"severity": severity}
        if user_id:
            query["user_id"] = user_id
        
        return list(self.alerts.find(query).sort("created_at", DESCENDING).limit(limit))
    
    def get_unresolved_alerts(self, user_id: str = None) -> List[Dict]:
        """Get all unresolved alerts"""
        query = {"status": {"$in": ["active", "acknowledged"]}}
        if user_id:
            query["user_id"] = user_id
        
        return list(self.alerts.find(query).sort([
            ("severity", DESCENDING),
            ("created_at", DESCENDING)
        ]))
    
    def auto_resolve_expired(self) -> int:
        """Auto-resolve alerts past their auto_resolve_at time"""
        result = self.alerts.update_many(
            {
                "auto_resolve_at": {"$lte": datetime.now().isoformat()},
                "status": "active",
                "auto_resolved": False
            },
            {
                "$set": {
                    "status": "resolved",
                    "auto_resolved": True,
                    "resolved_at": datetime.now().isoformat(),
                    "resolved_by": {"user_id": "system", "name": "Auto-Resolver"},
                    "resolution_note": "Auto-resolved by system",
                    "updated_at": datetime.now().isoformat()
                }
            }
        )
        
        return result.modified_count
    
    def get_statistics(self, user_id: str = None) -> Dict:
        """Get alert statistics"""
        match_query = {}
        if user_id:
            match_query["user_id"] = user_id
        
        pipeline = [
            {"$match": match_query},
            {
                "$group": {
                    "_id": None,
                    "total": {"$sum": 1},
                    "active": {
                        "$sum": {"$cond": [{"$eq": ["$status", "active"]}, 1, 0]}
                    },
                    "acknowledged": {
                        "$sum": {"$cond": [{"$eq": ["$status", "acknowledged"]}, 1, 0]}
                    },
                    "resolved": {
                        "$sum": {"$cond": [{"$eq": ["$status", "resolved"]}, 1, 0]}
                    },
                    "critical": {
                        "$sum": {"$cond": [{"$eq": ["$severity", "critical"]}, 1, 0]}
                    },
                    "high": {
                        "$sum": {"$cond": [{"$eq": ["$severity", "high"]}, 1, 0]}
                    },
                    "medium": {
                        "$sum": {"$cond": [{"$eq": ["$severity", "medium"]}, 1, 0]}
                    },
                    "low": {
                        "$sum": {"$cond": [{"$eq": ["$severity", "low"]}, 1, 0]}
                    }
                }
            }
        ]
        
        result = list(self.alerts.aggregate(pipeline))
        
        if result:
            stats = result[0]
            stats.pop("_id")
            return stats
        else:
            return {
                "total": 0,
                "active": 0,
                "acknowledged": 0,
                "resolved": 0,
                "critical": 0,
                "high": 0,
                "medium": 0,
                "low": 0
            }
    
    def close(self):
        """Close MongoDB connection"""
        self.client.close()


# Example usage
if __name__ == "__main__":
    # Initialize database
    db = AlertDatabase()
    
    print("="*60)
    print("MongoDB Alert Database - Test")
    print("="*60)
    
    # Get statistics
    stats = db.get_statistics()
    print(f"\nDatabase Statistics:")
    print(f"  Total Alerts:        {stats['total']}")
    print(f"  Active:              {stats['active']}")
    print(f"  Acknowledged:        {stats['acknowledged']}")
    print(f"  Resolved:            {stats['resolved']}")
    print(f"  Critical:            {stats['critical']}")
    print(f"  High:                {stats['high']}")
    print(f"  Medium:              {stats['medium']}")
    print(f"  Low:                 {stats['low']}")
    
    print("\n" + "="*60)
    
    # Auto-resolve expired alerts
    resolved_count = db.auto_resolve_expired()
    if resolved_count > 0:
        print(f"Auto-resolved {resolved_count} expired alerts")
    
    db.close()
