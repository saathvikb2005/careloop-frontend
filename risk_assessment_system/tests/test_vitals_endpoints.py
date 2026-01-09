"""
Test script for new vitals endpoints
"""

import requests
import json
from datetime import datetime

BASE_URL = "http://127.0.0.1:8000"

def test_vitals_endpoints():
    """Test all new vitals endpoints"""
    
    print("=" * 80)
    print("TESTING NEW VITALS ENDPOINTS")
    print("=" * 80)
    
    # Get a patient_id from the database first
    print("\n1️⃣  Testing GET /vitals/user/{user_id}")
    print("-" * 80)
    
    try:
        response = requests.get(f"{BASE_URL}/vitals/user/user_1?limit=3")
        response.raise_for_status()
        data = response.json()
        print(f"✅ Status: {response.status_code}")
        print(f"📊 Found {data['count']} vitals for user_1")
        
        if data['count'] > 0:
            patient_id = str(data['data'][0]['patient_id'])
            print(f"📌 Using patient_id: {patient_id}")
            
            # Now test other endpoints with this patient_id
            
            print("\n2️⃣  Testing GET /vitals/patient/{patient_id}")
            print("-" * 80)
            response = requests.get(f"{BASE_URL}/vitals/patient/{patient_id}?limit=5")
            response.raise_for_status()
            data = response.json()
            print(f"✅ Status: {response.status_code}")
            print(f"📊 Found {data['count']} vitals for patient {patient_id}")
            
            # Print first vital
            if data['count'] > 0:
                vital = data['data'][0]
                print(f"\n📋 Latest Vital Record:")
                print(f"   HR: {vital.get('heart_rate', {}).get('value')} bpm")
                print(f"   BP: {vital.get('blood_pressure', {}).get('systolic')}/{vital.get('blood_pressure', {}).get('diastolic')} mmHg")
                print(f"   Blood Sugar: {vital.get('blood_sugar', {}).get('value')} mg/dL")
                print(f"   Temp: {vital.get('temperature', {}).get('value')}°C")
                print(f"   O2 Sat: {vital.get('oxygen_saturation', {}).get('value')}%")
                print(f"   Recorded: {vital.get('recorded_at')}")
            
            print("\n3️⃣  Testing GET /vitals/latest/{user_id}")
            print("-" * 80)
            response = requests.get(f"{BASE_URL}/vitals/latest/user_1?limit=3")
            response.raise_for_status()
            data = response.json()
            print(f"✅ Status: {response.status_code}")
            print(f"📊 Found {data['count']} latest vitals")
            
            print("\n4️⃣  Testing GET /vitals/abnormal/{patient_id}")
            print("-" * 80)
            response = requests.get(f"{BASE_URL}/vitals/abnormal/{patient_id}")
            response.raise_for_status()
            data = response.json()
            print(f"✅ Status: {response.status_code}")
            print(f"⚠️  Found {data['count']} abnormal vitals")
            
            print("\n5️⃣  Testing GET /vitals/stats/{patient_id}")
            print("-" * 80)
            response = requests.get(f"{BASE_URL}/vitals/stats/{patient_id}")
            response.raise_for_status()
            data = response.json()
            print(f"✅ Status: {response.status_code}")
            stats = data['statistics']
            print(f"📈 Vitals Statistics:")
            print(f"   Total: {stats['total']}")
            print(f"   Abnormal: {stats['abnormal']}")
            print(f"   Critical: {stats['critical']}")
            if 'averages' in stats:
                avg = stats['averages']
                print(f"   Avg HR: {avg.get('avg_heart_rate')}")
                print(f"   Avg Systolic BP: {avg.get('avg_systolic_bp')}")
            
            print("\n6️⃣  Testing POST /assess-risk-from-db")
            print("-" * 80)
            response = requests.post(
                f"{BASE_URL}/assess-risk-from-db",
                params={
                    "user_id": "user_1",
                    "patient_id": patient_id,
                    "limit": 5
                }
            )
            response.raise_for_status()
            data = response.json()
            print(f"✅ Status: {response.status_code}")
            print(f"📊 Vitals processed: {data['vitals_processed']}")
            
            assessment = data['assessment']
            print(f"\n🎯 Risk Assessment Results:")
            print(f"   Total Risk Score: {assessment.get('total_risk_percentage')}%")
            print(f"   Current Risk: {assessment.get('risk_breakdown', {}).get('currentVitals')}%")
            print(f"   Trend Risk: {assessment.get('risk_breakdown', {}).get('trends')}%")
            print(f"   History Risk: {assessment.get('risk_breakdown', {}).get('medicalHistory')}%")
            print(f"   Risk Level: {assessment.get('risk_level')}")
            print(f"   Action: {assessment.get('action_recommended')}")
            print(f"   Alert Generated: {assessment.get('alert_generated')}")
            
            print("\n✅ All endpoint tests completed successfully!")
            
        else:
            print("❌ No vitals found in database")
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Error: {str(e)}")
        if hasattr(e.response, 'text'):
            print(f"   Response: {e.response.text}")
    
    print("\n" + "=" * 80)


def test_workflow():
    """Test complete workflow: fetch vitals → assess risk → create alert"""
    
    print("\n" + "=" * 80)
    print("TESTING COMPLETE WORKFLOW")
    print("=" * 80)
    
    try:
        # Step 1: Fetch vitals from database
        print("\n📊 Step 1: Fetching vitals from database...")
        response = requests.get(f"{BASE_URL}/vitals/user/user_1?limit=5")
        response.raise_for_status()
        vitals_data = response.json()
        
        if vitals_data['count'] == 0:
            print("❌ No vitals found")
            return
        
        patient_id = str(vitals_data['data'][0]['patient_id'])
        print(f"✅ Found {vitals_data['count']} vitals for patient")
        
        # Step 2: Assess risk
        print("\n🎯 Step 2: Assessing risk from vitals...")
        response = requests.post(
            f"{BASE_URL}/assess-risk-from-db",
            params={
                "user_id": "user_1",
                "patient_id": patient_id,
                "limit": 5
            }
        )
        response.raise_for_status()
        assessment_data = response.json()
        
        risk_score = assessment_data['assessment']['total_risk_percentage']
        print(f"✅ Risk Score: {risk_score}%")
        
        # Step 3: Get alerts (check if any were auto-created)
        print("\n🚨 Step 3: Checking alerts...")
        response = requests.get(f"{BASE_URL}/alerts/{patient_id}")
        response.raise_for_status()
        alerts_data = response.json()
        print(f"✅ Found {len(alerts_data['data'])} alerts for patient")
        
        print("\n✅ Workflow test completed successfully!")
        
    except Exception as e:
        print(f"❌ Workflow test failed: {str(e)}")
    
    print("\n" + "=" * 80)


if __name__ == "__main__":
    test_vitals_endpoints()
    test_workflow()
