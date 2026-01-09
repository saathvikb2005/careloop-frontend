"""
MongoDB Connection Test
Tests connection to your MongoDB Atlas database
"""

from alert_db import AlertDatabase
from datetime import datetime

print("="*60)
print("MongoDB Atlas Connection Test")
print("="*60)

try:
    # Initialize database
    print("\n1. Connecting to MongoDB Atlas...")
    db = AlertDatabase()
    
    # Test connection
    print("   Testing connection...")
    db.client.server_info()
    print("   ✓ Successfully connected!")
    
    # Get database info
    print(f"\n2. Database: {db.db.name}")
    print(f"   Collection: alerts")
    
    # Get statistics
    print("\n3. Fetching statistics...")
    stats = db.get_statistics()
    
    print("\n   Current Database Statistics:")
    print(f"   • Total Alerts:        {stats['total']}")
    print(f"   • Active:              {stats['active']}")
    print(f"   • Acknowledged:        {stats['acknowledged']}")
    print(f"   • Resolved:            {stats['resolved']}")
    print(f"   • Critical:            {stats['critical']}")
    print(f"   • High:                {stats['high']}")
    print(f"   • Medium:              {stats['medium']}")
    print(f"   • Low:                 {stats['low']}")
    
    # List collections
    print("\n4. Available Collections:")
    collections = db.db.list_collection_names()
    for coll in collections:
        count = db.db[coll].count_documents({})
        print(f"   • {coll}: {count} documents")
    
    # Test queries
    print("\n5. Testing Queries...")
    
    # Get critical alerts
    critical = db.get_critical_alerts()
    print(f"   • Critical Alerts: {len(critical)} found")
    
    # Get unresolved alerts
    unresolved = db.get_unresolved_alerts()
    print(f"   • Unresolved Alerts: {len(unresolved)} found")
    
    if unresolved:
        print("\n6. Sample Alert Data (First Unresolved):")
        sample = unresolved[0]
        print(f"   • Alert ID: {sample.get('alert_id', 'N/A')}")
        print(f"   • Type: {sample.get('alert_type', 'N/A')}")
        print(f"   • Severity: {sample.get('severity', 'N/A')}")
        print(f"   • Status: {sample.get('status', 'N/A')}")
        print(f"   • Patient ID: {sample.get('patient_id', 'N/A')}")
    
    print("\n" + "="*60)
    print("✓ Connection Test PASSED")
    print("="*60)
    
    db.close()
    
except Exception as e:
    print(f"\n✗ Connection Test FAILED")
    print(f"   Error: {str(e)}")
    print("="*60)
    print("\nTroubleshooting:")
    print("1. Check if MongoDB Atlas allows connections from your IP")
    print("2. Verify username and password are correct")
    print("3. Ensure database network access is configured")
    print("="*60)
