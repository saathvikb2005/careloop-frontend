"""
Database operations for Vitals collection.
Handles CRUD operations for vital signs data.
"""

from pymongo import MongoClient
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import os
from .config import MONGODB_URI, MONGODB_DATABASE_NAME


class VitalsDatabase:
    """Handle vitals database operations"""
    
    def __init__(self):
        """Initialize MongoDB connection"""
        self.client = MongoClient(MONGODB_URI)
        self.db = self.client[MONGODB_DATABASE_NAME]
        self.collection = self.db['vitals']
        self._create_indexes()
    
    def _create_indexes(self):
        """Create indexes for efficient querying"""
        try:
            self.collection.create_index([('user_id', 1), ('recorded_at', -1)])
            self.collection.create_index([('patient_id', 1), ('recorded_at', -1)])
            self.collection.create_index([('vitals_id', 1)], unique=True)
            self.collection.create_index([('flags.abnormal', 1)])
            self.collection.create_index([('flags.critical', 1)])
            self.collection.create_index([('source', 1)])
            self.collection.create_index([('recorded_at', -1)])
        except Exception as e:
            print(f"Index creation warning: {str(e)}")
    
    def create_vitals(self, vitals_data: Dict) -> str:
        """
        Create a new vitals record
        
        Args:
            vitals_data: Dictionary with vitals information
            
        Returns:
            vitals_id of the created record
        """
        try:
            result = self.collection.insert_one(vitals_data)
            return str(result.inserted_id)
        except Exception as e:
            raise Exception(f"Failed to create vitals: {str(e)}")
    
    def get_vitals_by_id(self, vitals_id: str) -> Optional[Dict]:
        """Get vitals by vitals_id"""
        try:
            return self.collection.find_one({'vitals_id': vitals_id})
        except Exception as e:
            raise Exception(f"Failed to retrieve vitals: {str(e)}")
    
    def get_patient_vitals(self, patient_id: str, limit: int = 50, skip: int = 0) -> List[Dict]:
        """
        Get vitals for a patient
        
        Args:
            patient_id: Patient ID (string or ObjectId)
            limit: Maximum records to return
            skip: Number of records to skip
            
        Returns:
            List of vitals records
        """
        try:
            from bson import ObjectId
            # Try to convert to ObjectId if it looks like one
            query = {'patient_id': patient_id}
            try:
                if len(patient_id) == 24:  # Valid ObjectId string length
                    query = {'patient_id': ObjectId(patient_id)}
            except:
                pass
            
            cursor = self.collection.find(query).sort('recorded_at', -1).skip(skip).limit(limit)
            return list(cursor)
        except Exception as e:
            raise Exception(f"Failed to retrieve patient vitals: {str(e)}")
    
    def get_user_vitals(self, user_id: str, limit: int = 50, skip: int = 0) -> List[Dict]:
        """
        Get vitals for a user
        
        Args:
            user_id: User ID
            limit: Maximum records to return
            skip: Number of records to skip
            
        Returns:
            List of vitals records
        """
        try:
            cursor = self.collection.find(
                {'user_id': user_id}
            ).sort('recorded_at', -1).skip(skip).limit(limit)
            return list(cursor)
        except Exception as e:
            raise Exception(f"Failed to retrieve user vitals: {str(e)}")
    
    def get_latest_vitals(self, user_id: str, limit: int = 1) -> List[Dict]:
        """Get latest vitals for user"""
        try:
            cursor = self.collection.find(
                {'user_id': user_id}
            ).sort('recorded_at', -1).limit(limit)
            return list(cursor)
        except Exception as e:
            raise Exception(f"Failed to retrieve latest vitals: {str(e)}")
    
    def get_vitals_by_date_range(self, patient_id: str, start_date: datetime, end_date: datetime) -> List[Dict]:
        """Get vitals within date range"""
        try:
            cursor = self.collection.find({
                'patient_id': patient_id,
                'recorded_at': {
                    '$gte': start_date,
                    '$lte': end_date
                }
            }).sort('recorded_at', -1)
            return list(cursor)
        except Exception as e:
            raise Exception(f"Failed to retrieve vitals by date range: {str(e)}")
    
    def get_abnormal_vitals(self, patient_id: str, limit: int = 50) -> List[Dict]:
        """Get abnormal vitals for patient"""
        try:
            cursor = self.collection.find({
                'patient_id': patient_id,
                'flags.abnormal': True
            }).sort('recorded_at', -1).limit(limit)
            return list(cursor)
        except Exception as e:
            raise Exception(f"Failed to retrieve abnormal vitals: {str(e)}")
    
    def get_critical_vitals(self, patient_id: str, limit: int = 50) -> List[Dict]:
        """Get critical vitals for patient"""
        try:
            cursor = self.collection.find({
                'patient_id': patient_id,
                'flags.critical': True
            }).sort('recorded_at', -1).limit(limit)
            return list(cursor)
        except Exception as e:
            raise Exception(f"Failed to retrieve critical vitals: {str(e)}")
    
    def get_vitals_by_source(self, patient_id: str, source: str, limit: int = 50) -> List[Dict]:
        """Get vitals by specific source"""
        try:
            cursor = self.collection.find({
                'patient_id': patient_id,
                'source': source
            }).sort('recorded_at', -1).limit(limit)
            return list(cursor)
        except Exception as e:
            raise Exception(f"Failed to retrieve vitals by source: {str(e)}")
    
    def update_vitals(self, vitals_id: str, update_data: Dict) -> bool:
        """Update vitals record"""
        try:
            update_data['updated_at'] = datetime.now()
            result = self.collection.update_one(
                {'vitals_id': vitals_id},
                {'$set': update_data}
            )
            return result.modified_count > 0
        except Exception as e:
            raise Exception(f"Failed to update vitals: {str(e)}")
    
    def add_alert_reference(self, vitals_id: str, alert_id: str) -> bool:
        """Add alert reference to vitals"""
        try:
            result = self.collection.update_one(
                {'vitals_id': vitals_id},
                {'$addToSet': {'generated_alerts': alert_id}}
            )
            return result.modified_count > 0
        except Exception as e:
            raise Exception(f"Failed to add alert reference: {str(e)}")
    
    def get_vitals_statistics(self, patient_id: str) -> Dict:
        """Get statistics for patient vitals"""
        try:
            stats = {
                'total': self.collection.count_documents({'patient_id': patient_id}),
                'abnormal': self.collection.count_documents({
                    'patient_id': patient_id,
                    'flags.abnormal': True
                }),
                'critical': self.collection.count_documents({
                    'patient_id': patient_id,
                    'flags.critical': True
                })
            }
            
            # Get average values
            pipeline = [
                {'$match': {'patient_id': patient_id}},
                {
                    '$group': {
                        '_id': None,
                        'avg_heart_rate': {'$avg': '$heart_rate.value'},
                        'avg_systolic_bp': {'$avg': '$blood_pressure.systolic'},
                        'avg_diastolic_bp': {'$avg': '$blood_pressure.diastolic'},
                        'avg_blood_sugar': {'$avg': '$blood_sugar.value'},
                        'avg_temperature': {'$avg': '$temperature.value'},
                        'avg_oxygen_sat': {'$avg': '$oxygen_saturation.value'}
                    }
                }
            ]
            
            result = list(self.collection.aggregate(pipeline))
            if result:
                stats['averages'] = result[0]
            
            return stats
        except Exception as e:
            raise Exception(f"Failed to get vitals statistics: {str(e)}")
    
    def delete_vitals(self, vitals_id: str) -> bool:
        """Delete vitals record"""
        try:
            result = self.collection.delete_one({'vitals_id': vitals_id})
            return result.deleted_count > 0
        except Exception as e:
            raise Exception(f"Failed to delete vitals: {str(e)}")
    
    def close(self):
        """Close MongoDB connection"""
        self.client.close()
