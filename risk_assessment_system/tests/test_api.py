"""
Test script for Risk Assessment API
Run this after starting the server to test the API
"""

import requests
from datetime import datetime, timedelta

# API base URL
BASE_URL = "http://127.0.0.1:8000"

def test_health_check():
    """Test health check endpoint"""
    print("\n" + "="*60)
    print("Testing Health Check Endpoint")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
    return response.status_code == 200


def test_single_assessment():
    """Test single patient risk assessment"""
    print("\n" + "="*60)
    print("Testing Single Patient Risk Assessment")
    print("="*60)
    
    payload = {
        "patient": {
            "patient_id": "P001",
            "age": 72,
            "diabetes": True,
            "hypertension": True,
            "heart_disease": False,
            "respiratory_disease": False
        },
        "vitals": [
            {
                "timestamp": (datetime.now() - timedelta(hours=24)).isoformat(),
                "sbp": 135,
                "dbp": 85,
                "hr": 78,
                "spo2": 96,
                "sugar": 160
            },
            {
                "timestamp": (datetime.now() - timedelta(hours=12)).isoformat(),
                "sbp": 142,
                "dbp": 92,
                "hr": 88,
                "spo2": 93,
                "sugar": 190
            },
            {
                "timestamp": datetime.now().isoformat(),
                "sbp": 150,
                "dbp": 95,
                "hr": 105,
                "spo2": 91,
                "sugar": 210
            }
        ]
    }
    
    print("\nSending request...")
    response = requests.post(f"{BASE_URL}/assess-risk", json=payload)
    
    print(f"Status Code: {response.status_code}")
    print(f"\nResponse:")
    result = response.json()
    
    if response.status_code == 200:
        data = result['data']
        print(f"  Patient ID:         {data['patient_id']}")
        print(f"  Risk Percentage:    {data['risk_percentage']}%")
        print(f"  Risk Level:         {data['risk_level']}")
        print(f"  Recommended Action: {data['recommended_action']}")
        print(f"  Timestamp:          {data['timestamp']}")
    else:
        print(f"  Error: {result}")
    
    return response.status_code == 200


def test_batch_assessment():
    """Test batch patient risk assessment"""
    print("\n" + "="*60)
    print("Testing Batch Patient Risk Assessment")
    print("="*60)
    
    payload = [
        {
            "patient": {
                "patient_id": "P001",
                "age": 72,
                "diabetes": True,
                "hypertension": True,
                "heart_disease": False,
                "respiratory_disease": False
            },
            "vitals": [
                {
                    "timestamp": datetime.now().isoformat(),
                    "sbp": 150,
                    "dbp": 95,
                    "hr": 105,
                    "spo2": 91,
                    "sugar": 210
                }
            ]
        },
        {
            "patient": {
                "patient_id": "P002",
                "age": 45,
                "diabetes": False,
                "hypertension": False,
                "heart_disease": False,
                "respiratory_disease": False
            },
            "vitals": [
                {
                    "timestamp": datetime.now().isoformat(),
                    "sbp": 120,
                    "dbp": 80,
                    "hr": 72,
                    "spo2": 98,
                    "sugar": 110
                }
            ]
        }
    ]
    
    print("\nSending batch request...")
    response = requests.post(f"{BASE_URL}/batch-assess-risk", json=payload)
    
    print(f"Status Code: {response.status_code}")
    print(f"\nResponse:")
    result = response.json()
    
    if response.status_code == 200:
        print(f"  Status: {result['status']}")
        print(f"  Processed: {result['processed']} patients")
        print(f"\n  Results:")
        for i, patient_result in enumerate(result['results'], 1):
            print(f"\n  Patient {i}:")
            print(f"    ID:                 {patient_result['patient_id']}")
            print(f"    Risk Percentage:    {patient_result['risk_percentage']}%")
            print(f"    Risk Level:         {patient_result['risk_level']}")
            print(f"    Recommended Action: {patient_result['recommended_action']}")
    else:
        print(f"  Error: {result}")
    
    return response.status_code == 200


if __name__ == "__main__":
    print("="*60)
    print("Patient Risk Assessment API - Test Suite")
    print("="*60)
    print("Make sure the server is running at http://127.0.0.1:8000")
    
    try:
        # Run tests
        health_ok = test_health_check()
        single_ok = test_single_assessment()
        batch_ok = test_batch_assessment()
        
        # Summary
        print("\n" + "="*60)
        print("Test Summary")
        print("="*60)
        print(f"Health Check:        {'✓ PASS' if health_ok else '✗ FAIL'}")
        print(f"Single Assessment:   {'✓ PASS' if single_ok else '✗ FAIL'}")
        print(f"Batch Assessment:    {'✓ PASS' if batch_ok else '✗ FAIL'}")
        print("="*60)
        
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Could not connect to server!")
        print("Please start the server first by running: python kk.py")
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
