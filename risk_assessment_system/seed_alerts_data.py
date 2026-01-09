"""
Seed sample alerts data into MongoDB following the Mongoose Alert schema structure.
This script creates realistic sample alerts for testing and demonstration.
"""

import os
import sys
from datetime import datetime, timedelta
from pymongo import MongoClient
from bson.objectid import ObjectId
import random
import json

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from config import MONGODB_URI, MONGODB_DATABASE_NAME


class AlertsSeedData:
    """Generate and seed sample alerts data to MongoDB"""
    
    def __init__(self):
        """Initialize MongoDB connection"""
        self.client = MongoClient(MONGODB_URI)
        self.db = self.client[MONGODB_DATABASE_NAME]
        self.alerts_collection = self.db['alerts']
        self.vitals_collection = self.db['vitals']
    
    def get_patient_ids(self):
        """Get all patient IDs from vitals collection"""
        vitals = self.vitals_collection.find().limit(5)
        patient_ids = {}
        for vital in vitals:
            user_id = vital['user_id']
            patient_id = str(vital['patient_id'])
            if user_id not in patient_ids:
                patient_ids[user_id] = patient_id
        return patient_ids
    
    def generate_sample_alerts(self, patient_ids, alerts_per_patient=8):
        """Generate sample alerts data"""
        sample_alerts = []
        
        alert_types = [
            'HIGH_HEART_RATE',
            'LOW_HEART_RATE',
            'HIGH_BLOOD_PRESSURE',
            'LOW_BLOOD_PRESSURE',
            'HIGH_BLOOD_SUGAR',
            'LOW_BLOOD_SUGAR',
            'HIGH_TEMPERATURE',
            'LOW_TEMPERATURE',
            'LOW_OXYGEN_SATURATION',
            'IRREGULAR_HEART_RHYTHM',
            'RAPID_BREATHING',
            'ABNORMAL_WEIGHT_CHANGE',
            'MEDICATION_REMINDER',
            'FOLLOW_UP_APPOINTMENT',
            'DEVICE_SYNC_FAILURE',
            'DATA_QUALITY_ISSUE'
        ]
        
        severities = ['low', 'medium', 'high', 'critical']
        statuses = ['active', 'acknowledged', 'resolved', 'dismissed']
        
        for user_id, patient_id in patient_ids.items():
            for i in range(alerts_per_patient):
                # Vary the timestamp
                days_ago = random.randint(0, 30)
                hours_ago = random.randint(0, 23)
                minutes_ago = random.randint(0, 59)
                created_at = datetime.now() - timedelta(days=days_ago, hours=hours_ago, minutes=minutes_ago)
                
                # Random alert type and severity
                alert_type = random.choice(alert_types)
                severity = random.choice(severities)
                status = random.choice(statuses)
                
                # Generate different scenarios
                scenario = i % 4
                
                if scenario == 0:
                    # Active alert
                    alert = self._generate_active_alert(user_id, patient_id, alert_type, severity, created_at)
                elif scenario == 1:
                    # Acknowledged alert
                    alert = self._generate_acknowledged_alert(user_id, patient_id, alert_type, severity, created_at)
                elif scenario == 2:
                    # Resolved alert
                    alert = self._generate_resolved_alert(user_id, patient_id, alert_type, severity, created_at)
                else:
                    # Escalated alert
                    alert = self._generate_escalated_alert(user_id, patient_id, alert_type, severity, created_at)
                
                sample_alerts.append(alert)
        
        return sample_alerts
    
    def _generate_active_alert(self, user_id, patient_id, alert_type, severity, created_at):
        """Generate an active alert"""
        return {
            'alert_id': f'alert_{int(created_at.timestamp())}_{random.randint(1000, 9999)}',
            'patient_id': ObjectId(patient_id),
            'user_id': user_id,
            
            'alert_type': alert_type,
            'severity': severity,
            'status': 'active',
            
            'title': self._get_alert_title(alert_type),
            'description': self._get_alert_description(alert_type, severity),
            'message': f'{alert_type} detected in patient vitals',
            
            'created_at': created_at,
            'updated_at': created_at,
            'resolved_at': None,
            
            'triggered_by': {
                'vitals_id': f'vitals_{random.randint(100000, 999999)}',
                'measurement_type': self._get_measurement_type(alert_type),
                'measurement_value': random.randint(40, 200),
                'threshold_value': random.randint(100, 160),
                'compared_with': 'threshold'
            },
            
            'vital_signs': self._get_vital_signs_snapshot(alert_type),
            
            'priority_level': 1 if severity == 'critical' else 2 if severity == 'high' else 3,
            
            'escalation_level': 0,
            'escalated': False,
            'escalated_at': None,
            'escalated_to': [],
            
            'auto_resolution': {
                'enabled': True,
                'auto_resolve_at': created_at + timedelta(hours=random.randint(2, 24)),
                'resolved_automatically': False
            },
            
            'notifications_sent': {
                'patient': True,
                'sent_at': created_at,
                'method': random.choice(['email', 'sms', 'push_notification']),
                'status': 'sent'
            },
            
            'acknowledged_by': None,
            'acknowledged_at': None,
            'acknowledgment_notes': None,
            
            'action_taken': None,
            'resolved_by': None,
            'resolution_notes': None,
            
            'risk_score': random.randint(25, 100),
            'confidence_score': round(random.uniform(0.7, 1.0), 2),
            
            'related_alerts': [],
            'recommendations': self._get_recommendations(alert_type),
            
            'metadata': {
                'source_system': 'risk_assessment_engine',
                'processing_time_ms': random.randint(100, 500),
                'rule_version': '2.1.0',
                'model_version': 'v1.0.0'
            },
            
            'audit_trail': [
                {
                    'action': 'created',
                    'performed_by': 'system',
                    'timestamp': created_at,
                    'details': 'Alert auto-generated from risk assessment'
                }
            ]
        }
    
    def _generate_acknowledged_alert(self, user_id, patient_id, alert_type, severity, created_at):
        """Generate an acknowledged alert"""
        alert = self._generate_active_alert(user_id, patient_id, alert_type, severity, created_at)
        
        acknowledged_at = created_at + timedelta(hours=random.randint(1, 6))
        
        alert['status'] = 'acknowledged'
        alert['acknowledged_by'] = {
            'user_id': f'healthcare_provider_{random.randint(1, 5)}',
            'name': f'Dr. Provider {random.randint(1, 5)}',
            'role': 'healthcare_provider'
        }
        alert['acknowledged_at'] = acknowledged_at
        alert['acknowledgment_notes'] = random.choice([
            'Patient contacted, monitoring situation',
            'Treatment plan adjusted',
            'Follow-up scheduled',
            'Medication review completed',
            'No immediate action required'
        ])
        
        alert['audit_trail'].append({
            'action': 'acknowledged',
            'performed_by': alert['acknowledged_by']['user_id'],
            'timestamp': acknowledged_at,
            'details': alert['acknowledgment_notes']
        })
        
        return alert
    
    def _generate_resolved_alert(self, user_id, patient_id, alert_type, severity, created_at):
        """Generate a resolved alert"""
        alert = self._generate_acknowledged_alert(user_id, patient_id, alert_type, severity, created_at)
        
        resolved_at = alert['acknowledged_at'] + timedelta(hours=random.randint(2, 48))
        
        alert['status'] = 'resolved'
        alert['resolved_at'] = resolved_at
        alert['resolved_by'] = {
            'user_id': alert['acknowledged_by']['user_id'],
            'name': alert['acknowledged_by']['name'],
            'role': alert['acknowledged_by']['role']
        }
        alert['resolution_notes'] = random.choice([
            'Vitals normalized after intervention',
            'Patient compliant with treatment',
            'Situation stabilized',
            'Medical issue resolved',
            'Continuous monitoring recommended'
        ])
        
        alert['updated_at'] = resolved_at
        alert['auto_resolution']['resolved_automatically'] = random.choice([True, False])
        
        alert['audit_trail'].append({
            'action': 'resolved',
            'performed_by': alert['resolved_by']['user_id'],
            'timestamp': resolved_at,
            'details': alert['resolution_notes']
        })
        
        return alert
    
    def _generate_escalated_alert(self, user_id, patient_id, alert_type, severity, created_at):
        """Generate an escalated alert"""
        alert = self._generate_acknowledged_alert(user_id, patient_id, alert_type, severity, created_at)
        
        escalated_at = alert['acknowledged_at'] + timedelta(hours=random.randint(1, 4))
        
        alert['status'] = 'active'
        alert['escalation_level'] = random.randint(1, 3)
        alert['escalated'] = True
        alert['escalated_at'] = escalated_at
        alert['escalated_to'] = [
            {
                'user_id': f'specialist_{random.randint(1, 3)}',
                'name': f'Dr. Specialist {random.randint(1, 3)}',
                'role': 'specialist',
                'specialty': random.choice(['cardiology', 'endocrinology', 'emergency_medicine']),
                'escalated_at': escalated_at
            }
        ]
        
        alert['priority_level'] = 1  # Critical
        
        alert['audit_trail'].append({
            'action': 'escalated',
            'performed_by': alert['acknowledged_by']['user_id'],
            'timestamp': escalated_at,
            'details': f"Escalated to {alert['escalated_to'][0]['name']} ({alert['escalated_to'][0]['specialty']})"
        })
        
        return alert
    
    def _get_alert_title(self, alert_type):
        """Get alert title based on type"""
        titles = {
            'HIGH_HEART_RATE': 'High Heart Rate',
            'LOW_HEART_RATE': 'Low Heart Rate',
            'HIGH_BLOOD_PRESSURE': 'High Blood Pressure',
            'LOW_BLOOD_PRESSURE': 'Low Blood Pressure',
            'HIGH_BLOOD_SUGAR': 'High Blood Sugar',
            'LOW_BLOOD_SUGAR': 'Low Blood Sugar',
            'HIGH_TEMPERATURE': 'High Temperature/Fever',
            'LOW_TEMPERATURE': 'Low Temperature',
            'LOW_OXYGEN_SATURATION': 'Low Oxygen Saturation',
            'IRREGULAR_HEART_RHYTHM': 'Irregular Heart Rhythm',
            'RAPID_BREATHING': 'Rapid Breathing',
            'ABNORMAL_WEIGHT_CHANGE': 'Abnormal Weight Change',
            'MEDICATION_REMINDER': 'Medication Reminder',
            'FOLLOW_UP_APPOINTMENT': 'Follow-up Appointment',
            'DEVICE_SYNC_FAILURE': 'Device Sync Failure',
            'DATA_QUALITY_ISSUE': 'Data Quality Issue'
        }
        return titles.get(alert_type, alert_type)
    
    def _get_alert_description(self, alert_type, severity):
        """Get alert description"""
        descriptions = {
            'HIGH_HEART_RATE': 'Patient heart rate is higher than normal range',
            'LOW_HEART_RATE': 'Patient heart rate is lower than normal range',
            'HIGH_BLOOD_PRESSURE': 'Blood pressure reading is elevated',
            'LOW_BLOOD_PRESSURE': 'Blood pressure reading is dangerously low',
            'HIGH_BLOOD_SUGAR': 'Blood glucose level is above target range',
            'LOW_BLOOD_SUGAR': 'Blood glucose level is critically low',
            'HIGH_TEMPERATURE': 'Patient temperature indicates fever',
            'LOW_TEMPERATURE': 'Patient temperature is abnormally low',
            'LOW_OXYGEN_SATURATION': 'Oxygen saturation below safe levels',
            'IRREGULAR_HEART_RHYTHM': 'Irregular heart rhythm detected',
            'RAPID_BREATHING': 'Respiratory rate is elevated',
            'ABNORMAL_WEIGHT_CHANGE': 'Significant weight change detected',
            'MEDICATION_REMINDER': 'Time to take scheduled medication',
            'FOLLOW_UP_APPOINTMENT': 'Follow-up appointment due',
            'DEVICE_SYNC_FAILURE': 'Device failed to sync data',
            'DATA_QUALITY_ISSUE': 'Low confidence in vital measurement'
        }
        return descriptions.get(alert_type, f'{alert_type} alert - Severity: {severity}')
    
    def _get_measurement_type(self, alert_type):
        """Get measurement type from alert type"""
        mapping = {
            'HIGH_HEART_RATE': 'heart_rate',
            'LOW_HEART_RATE': 'heart_rate',
            'HIGH_BLOOD_PRESSURE': 'blood_pressure',
            'LOW_BLOOD_PRESSURE': 'blood_pressure',
            'HIGH_BLOOD_SUGAR': 'blood_sugar',
            'LOW_BLOOD_SUGAR': 'blood_sugar',
            'HIGH_TEMPERATURE': 'temperature',
            'LOW_TEMPERATURE': 'temperature',
            'LOW_OXYGEN_SATURATION': 'oxygen_saturation',
            'IRREGULAR_HEART_RHYTHM': 'heart_rate',
            'RAPID_BREATHING': 'respiratory_rate',
            'ABNORMAL_WEIGHT_CHANGE': 'weight',
        }
        return mapping.get(alert_type, 'unknown')
    
    def _get_vital_signs_snapshot(self, alert_type):
        """Get vital signs snapshot"""
        return {
            'heart_rate': random.randint(60, 140),
            'blood_pressure_systolic': random.randint(90, 180),
            'blood_pressure_diastolic': random.randint(50, 120),
            'blood_sugar': random.randint(70, 250),
            'temperature': round(random.uniform(36.0, 39.5), 1),
            'oxygen_saturation': random.randint(85, 100),
            'respiratory_rate': random.randint(12, 40),
            'recorded_at': datetime.now()
        }
    
    def _get_recommendations(self, alert_type):
        """Get recommendations for alert"""
        recommendations = {
            'HIGH_HEART_RATE': [
                'Reduce physical activity',
                'Practice relaxation techniques',
                'Consult healthcare provider if persists'
            ],
            'LOW_HEART_RATE': [
                'Increase physical activity',
                'Ensure adequate rest',
                'Emergency care may be needed if severe'
            ],
            'HIGH_BLOOD_PRESSURE': [
                'Reduce salt intake',
                'Monitor daily',
                'Take prescribed medications',
                'Consult healthcare provider'
            ],
            'LOW_BLOOD_PRESSURE': [
                'Increase fluid intake',
                'Avoid rapid position changes',
                'Seek immediate medical attention'
            ],
            'HIGH_BLOOD_SUGAR': [
                'Review meal plan',
                'Check medication compliance',
                'Increase physical activity',
                'Contact diabetes specialist'
            ],
            'LOW_BLOOD_SUGAR': [
                'Consume fast-acting carbohydrates immediately',
                'Check glucose frequently',
                'Contact healthcare provider'
            ],
            'HIGH_TEMPERATURE': [
                'Rest and hydration',
                'Monitor temperature',
                'Consider fever-reducing medication',
                'Seek medical care if continues'
            ],
            'LOW_OXYGEN_SATURATION': [
                'Ensure clear airway',
                'Use oxygen if prescribed',
                'Seek immediate medical attention'
            ]
        }
        return recommendations.get(alert_type, ['Monitor closely', 'Consult healthcare provider'])
    
    def seed_data(self, clear_existing=False):
        """Seed data into MongoDB"""
        
        print("🌱 Starting Alerts Data Seed Process...")
        print(f"   Database: {MONGODB_DATABASE_NAME}")
        print(f"   Collection: alerts")
        
        # Clear existing data if requested
        if clear_existing:
            print("\n🗑️  Clearing existing alerts data...")
            result = self.alerts_collection.delete_many({})
            print(f"   Deleted {result.deleted_count} records")
        
        # Get patient IDs from vitals
        print("\n📊 Fetching patient information from vitals collection...")
        patient_ids = self.get_patient_ids()
        
        if not patient_ids:
            print("❌ No patient IDs found in vitals collection!")
            print("   Please run seed_vitals_data.py first")
            return 0
        
        print(f"   Found {len(patient_ids)} patients")
        
        # Generate sample data
        print(f"\n📊 Generating sample alert data...")
        alerts_per_patient = 8
        print(f"   Alerts per patient: {alerts_per_patient}")
        print(f"   Total alerts to generate: {len(patient_ids) * alerts_per_patient}")
        
        sample_alerts = self.generate_sample_alerts(patient_ids, alerts_per_patient)
        
        # Insert data
        print("\n📤 Inserting data into MongoDB...")
        result = self.alerts_collection.insert_many(sample_alerts)
        
        print(f"   ✅ Inserted {len(result.inserted_ids)} records")
        
        # Get statistics
        print("\n📈 Collection Statistics:")
        total = self.alerts_collection.count_documents({})
        active = self.alerts_collection.count_documents({'status': 'active'})
        acknowledged = self.alerts_collection.count_documents({'status': 'acknowledged'})
        resolved = self.alerts_collection.count_documents({'status': 'resolved'})
        critical = self.alerts_collection.count_documents({'severity': 'critical'})
        high = self.alerts_collection.count_documents({'severity': 'high'})
        
        print(f"   Total alerts: {total}")
        print(f"   Active: {active}")
        print(f"   Acknowledged: {acknowledged}")
        print(f"   Resolved: {resolved}")
        print(f"   Critical severity: {critical}")
        print(f"   High severity: {high}")
        
        # Show sample records
        print("\n📋 Sample Records Inserted:")
        print("=" * 90)
        
        for i, alert in enumerate(sample_alerts[:3]):  # Show first 3
            print(f"\nAlert {i+1}:")
            print(f"   Alert ID: {alert['alert_id']}")
            print(f"   User ID: {alert['user_id']}")
            print(f"   Alert Type: {alert['alert_type']}")
            print(f"   Title: {alert['title']}")
            print(f"   Severity: {alert['severity']}")
            print(f"   Status: {alert['status']}")
            print(f"   Priority Level: {alert['priority_level']}")
            print(f"   Risk Score: {alert['risk_score']}%")
            print(f"   Escalated: {alert['escalated']}")
            print(f"   Created: {alert['created_at'].strftime('%Y-%m-%d %H:%M:%S')}")
        
        print("\n" + "=" * 90)
        print("\n✅ Alerts Data Seeding Complete!")
        print("\nYou can now:")
        print("  1. Query alerts with GET /alerts/active")
        print("  2. Get alerts by patient with GET /alerts/patient/{patient_id}")
        print("  3. Get critical alerts with GET /alerts/critical")
        print("  4. Update alert status with PUT /alerts/{alert_id}/acknowledge")
        
        return len(result.inserted_ids)


def main():
    """Main entry point"""
    try:
        seeder = AlertsSeedData()
        
        # Check if connection works
        seeder.client.admin.command('ping')
        print("✓ MongoDB Connection: Success\n")
        
        # Seed data
        seeder.seed_data(clear_existing=False)
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == '__main__':
    main()
