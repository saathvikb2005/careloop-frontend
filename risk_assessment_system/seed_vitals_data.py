"""
Seed sample vitals data into MongoDB following the Mongoose schema structure.
This script creates realistic sample vital signs data for testing and demonstration.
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

class VitalsSeedData:
    """Generate and seed sample vitals data to MongoDB"""
    
    def __init__(self):
        """Initialize MongoDB connection"""
        self.client = MongoClient(MONGODB_URI)
        self.db = self.client[MONGODB_DATABASE_NAME]
        self.vitals_collection = self.db['vitals']
        
    def generate_sample_vitals(self, num_patients=5, readings_per_patient=10):
        """Generate sample vitals data"""
        sample_data = []
        
        # Sample patient IDs and user IDs
        patients = []
        for i in range(num_patients):
            patients.append({
                'patient_id': str(ObjectId()),
                'user_id': f'user_{i+1}',
                'name': f'Patient {i+1}'
            })
        
        # Generate readings for each patient
        for patient in patients:
            for j in range(readings_per_patient):
                # Vary the timestamp (readings spread over last 30 days)
                days_ago = random.randint(0, 30)
                hours_ago = random.randint(0, 23)
                recorded_at = datetime.now() - timedelta(days=days_ago, hours=hours_ago)
                
                # Generate different scenarios
                scenario = j % 5
                
                if scenario == 0:
                    # Normal vitals
                    vital = self._generate_normal_vitals(patient, recorded_at)
                elif scenario == 1:
                    # Slightly elevated vitals
                    vital = self._generate_elevated_vitals(patient, recorded_at)
                elif scenario == 2:
                    # High vitals (abnormal)
                    vital = self._generate_abnormal_vitals(patient, recorded_at)
                elif scenario == 3:
                    # Critical vitals
                    vital = self._generate_critical_vitals(patient, recorded_at)
                else:
                    # Post-exercise readings
                    vital = self._generate_post_exercise_vitals(patient, recorded_at)
                
                sample_data.append(vital)
        
        return sample_data
    
    def _generate_normal_vitals(self, patient, recorded_at):
        """Generate normal vital signs"""
        return {
            'vitals_id': f'vitals_{int(recorded_at.timestamp())}_{random.randint(1000, 9999)}',
            'user_id': patient['user_id'],
            'patient_id': ObjectId(patient['patient_id']),
            'recorded_at': recorded_at,
            
            'heart_rate': {
                'value': random.randint(60, 80),
                'unit': 'bpm',
                'measured_at': recorded_at
            },
            
            'blood_pressure': {
                'systolic': random.randint(110, 130),
                'diastolic': random.randint(70, 85),
                'unit': 'mmHg',
                'measured_at': recorded_at
            },
            
            'blood_sugar': {
                'value': random.randint(90, 120),
                'unit': 'mg/dL',
                'meal_context': random.choice(['fasting', 'before_meal', 'after_meal', 'random']),
                'measured_at': recorded_at
            },
            
            'temperature': {
                'value': round(random.uniform(36.5, 37.0), 1),
                'unit': 'celsius',
                'location': 'oral',
                'measured_at': recorded_at
            },
            
            'oxygen_saturation': {
                'value': random.randint(97, 100),
                'unit': '%',
                'measured_at': recorded_at
            },
            
            'respiratory_rate': {
                'value': random.randint(12, 18),
                'unit': 'breaths/min',
                'measured_at': recorded_at
            },
            
            'weight': {
                'value': round(random.uniform(65, 85), 1),
                'unit': 'kg',
                'measured_at': recorded_at
            },
            
            'height': {
                'value': random.randint(160, 185),
                'unit': 'cm',
                'measured_at': recorded_at
            },
            
            'source': random.choice(['manual_entry', 'fitbit', 'home_device', 'hospital_device']),
            
            'device_info': {
                'device_type': 'smartwatch',
                'device_model': 'Fitbit Sense',
                'device_id': f'device_{random.randint(1000, 9999)}',
                'app_version': '2.0.1',
                'sync_timestamp': recorded_at,
                'battery_level': random.randint(40, 100)
            },
            
            'accuracy': 'high',
            'confidence_score': round(random.uniform(0.85, 0.99), 2),
            
            'location_context': {
                'setting': 'home',
                'activity': 'resting'
            },
            
            'notes': 'Regular morning check-up',
            'symptoms': [],
            'medication_taken': random.choice([True, False]),
            
            'flags': {
                'abnormal': False,
                'critical': False,
                'requires_attention': False,
                'verified': True
            },
            
            'generated_alerts': [],
            
            'reference_ranges': {
                'heart_rate': {'min': 60, 'max': 100},
                'systolic_bp': {'min': 90, 'max': 120},
                'diastolic_bp': {'min': 60, 'max': 80},
                'blood_sugar': {'min': 70, 'max': 180},
                'temperature': {'min': 36, 'max': 37.5},
                'oxygen_saturation': {'min': 95, 'max': 100}
            },
            
            'trend_data': {
                'compared_to_previous': 'stable',
                'trend_direction': 'stable',
                'variance_from_baseline': 0
            },
            
            'processed': True,
            'processed_at': recorded_at,
            
            'sync_status': {
                'fitbit': {
                    'synced': True,
                    'last_sync': recorded_at,
                    'sync_error': None
                }
            },
            
            'entered_by': {
                'user_id': patient['user_id'],
                'name': patient['name'],
                'role': 'patient',
                'entry_method': 'automatic'
            },
            
            'validation': {
                'validated': True,
                'validated_by': {
                    'user_id': 'system',
                    'name': 'Automated System',
                    'role': 'system'
                },
                'validated_at': recorded_at,
                'validation_notes': 'Auto-validated: within normal ranges'
            }
        }
    
    def _generate_elevated_vitals(self, patient, recorded_at):
        """Generate slightly elevated vital signs"""
        vital = self._generate_normal_vitals(patient, recorded_at)
        
        vital['heart_rate']['value'] = random.randint(85, 100)
        vital['blood_pressure']['systolic'] = random.randint(130, 140)
        vital['blood_pressure']['diastolic'] = random.randint(85, 92)
        vital['blood_sugar']['value'] = random.randint(130, 160)
        vital['notes'] = 'Slightly elevated readings - possibly stress related'
        vital['flags']['abnormal'] = True
        vital['flags']['requires_attention'] = False
        
        return vital
    
    def _generate_abnormal_vitals(self, patient, recorded_at):
        """Generate abnormal vital signs"""
        vital = self._generate_normal_vitals(patient, recorded_at)
        
        vital['heart_rate']['value'] = random.randint(105, 120)
        vital['blood_pressure']['systolic'] = random.randint(145, 160)
        vital['blood_pressure']['diastolic'] = random.randint(95, 105)
        vital['blood_sugar']['value'] = random.randint(180, 250)
        vital['oxygen_saturation']['value'] = random.randint(93, 96)
        vital['temperature']['value'] = round(random.uniform(37.8, 38.5), 1)
        
        vital['notes'] = 'Abnormal readings - recommend follow-up'
        vital['symptoms'] = ['fatigue', 'headache']
        vital['flags']['abnormal'] = True
        vital['flags']['requires_attention'] = True
        vital['accuracy'] = 'high'
        
        return vital
    
    def _generate_critical_vitals(self, patient, recorded_at):
        """Generate critical vital signs"""
        vital = self._generate_normal_vitals(patient, recorded_at)
        
        vital['heart_rate']['value'] = random.choice([random.randint(40, 50), random.randint(130, 150)])
        vital['blood_pressure']['systolic'] = random.choice([random.randint(80, 85), random.randint(170, 190)])
        vital['blood_pressure']['diastolic'] = random.choice([random.randint(45, 50), random.randint(110, 130)])
        vital['blood_sugar']['value'] = random.choice([random.randint(40, 60), random.randint(300, 350)])
        vital['oxygen_saturation']['value'] = random.randint(85, 92)
        vital['temperature']['value'] = round(random.uniform(38.8, 40.5), 1)
        vital['respiratory_rate']['value'] = random.randint(25, 35)
        
        vital['notes'] = 'CRITICAL - Immediate medical attention required'
        vital['symptoms'] = ['severe_chest_pain', 'shortness_of_breath', 'dizziness']
        vital['flags']['abnormal'] = True
        vital['flags']['critical'] = True
        vital['flags']['requires_attention'] = True
        vital['accuracy'] = 'high'
        
        return vital
    
    def _generate_post_exercise_vitals(self, patient, recorded_at):
        """Generate post-exercise vital signs"""
        vital = self._generate_normal_vitals(patient, recorded_at)
        
        vital['heart_rate']['value'] = random.randint(110, 140)
        vital['blood_pressure']['systolic'] = random.randint(140, 160)
        vital['blood_pressure']['diastolic'] = random.randint(85, 100)
        vital['respiratory_rate']['value'] = random.randint(25, 35)
        
        vital['location_context']['activity'] = 'post_exercise'
        vital['notes'] = 'Post-exercise measurements - elevated readings expected'
        vital['flags']['abnormal'] = False
        vital['flags']['requires_attention'] = False
        
        return vital
    
    def seed_data(self, num_patients=5, readings_per_patient=10, clear_existing=False):
        """Seed data into MongoDB"""
        
        print("🌱 Starting Vitals Data Seed Process...")
        print(f"   Database: {MONGODB_DATABASE_NAME}")
        print(f"   Collection: vitals")
        
        # Clear existing data if requested
        if clear_existing:
            print("\n🗑️  Clearing existing vitals data...")
            result = self.vitals_collection.delete_many({})
            print(f"   Deleted {result.deleted_count} records")
        
        # Generate sample data
        print(f"\n📊 Generating sample data...")
        print(f"   Patients: {num_patients}")
        print(f"   Readings per patient: {readings_per_patient}")
        print(f"   Total readings: {num_patients * readings_per_patient}")
        
        sample_data = self.generate_sample_vitals(num_patients, readings_per_patient)
        
        # Insert data
        print("\n📤 Inserting data into MongoDB...")
        result = self.vitals_collection.insert_many(sample_data)
        
        print(f"   ✅ Inserted {len(result.inserted_ids)} records")
        
        # Get statistics
        print("\n📈 Collection Statistics:")
        total = self.vitals_collection.count_documents({})
        abnormal = self.vitals_collection.count_documents({'flags.abnormal': True})
        critical = self.vitals_collection.count_documents({'flags.critical': True})
        
        print(f"   Total vitals records: {total}")
        print(f"   Abnormal readings: {abnormal}")
        print(f"   Critical readings: {critical}")
        
        # Show sample records
        print("\n📋 Sample Records Inserted:")
        print("=" * 80)
        
        for i, record in enumerate(sample_data[:3]):  # Show first 3
            print(f"\nRecord {i+1}:")
            print(f"   Vitals ID: {record['vitals_id']}")
            print(f"   User ID: {record['user_id']}")
            print(f"   Heart Rate: {record['heart_rate']['value']} {record['heart_rate']['unit']}")
            print(f"   Blood Pressure: {record['blood_pressure']['systolic']}/{record['blood_pressure']['diastolic']} {record['blood_pressure']['unit']}")
            print(f"   Blood Sugar: {record['blood_sugar']['value']} {record['blood_sugar']['unit']}")
            print(f"   Temperature: {record['temperature']['value']}°{record['temperature']['unit'][0].upper()}")
            print(f"   O2 Saturation: {record['oxygen_saturation']['value']}%")
            print(f"   Abnormal: {record['flags']['abnormal']}")
            print(f"   Critical: {record['flags']['critical']}")
            print(f"   Source: {record['source']}")
            print(f"   Recorded: {record['recorded_at'].strftime('%Y-%m-%d %H:%M:%S')}")
        
        print("\n" + "=" * 80)
        print("\n✅ Vitals Data Seeding Complete!")
        print("\nYou can now:")
        print("  1. Test the API endpoints with POST /assess-risk")
        print("  2. Query vitals with GET /vitals/patient/{patient_id}")
        print("  3. Check alerts with GET /alerts/patient/{patient_id}")
        
        return len(result.inserted_ids)


def main():
    """Main entry point"""
    try:
        seeder = VitalsSeedData()
        
        # Check if connection works
        seeder.client.admin.command('ping')
        print("✓ MongoDB Connection: Success\n")
        
        # Seed data
        seeder.seed_data(
            num_patients=5,
            readings_per_patient=10,
            clear_existing=False  # Set to True to clear existing data first
        )
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        sys.exit(1)


if __name__ == '__main__':
    main()
