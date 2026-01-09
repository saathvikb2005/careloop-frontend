#!/usr/bin/env python3
"""
Risk Assessment System - Entry Point
Start the FastAPI server with MongoDB integration
"""

import sys
import os

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

import uvicorn
from src.main import app, alert_db, pipeline

def print_startup_info():
    """Print startup information"""
    print("\n" + "=" * 70)
    print(" " * 15 + "RISK ASSESSMENT SYSTEM - STARTUP")
    print("=" * 70)
    print(f"\n📊 Server Configuration:")
    print(f"   • URL: http://127.0.0.1:8000")
    print(f"   • API Docs: http://127.0.0.1:8000/docs")
    print(f"   • ReDoc: http://127.0.0.1:8000/redoc")
    
    print(f"\n🗄️  Database Configuration:")
    print(f"   • Database: careloop")
    print(f"   • Collection: vitals & alerts")
    
    print(f"\n✅ Testing Connections...")
    
    try:
        # Test database connection
        alert_db.client.server_info()
        print(f"   ✓ MongoDB: Connected")
        
        # Get statistics
        stats = alert_db.get_statistics()
        print(f"\n📈 Database Statistics:")
        print(f"   • Total Alerts: {stats['total']}")
        print(f"   • Active Alerts: {stats['active']}")
        print(f"   • Critical Alerts: {stats['critical']}")
    except Exception as e:
        print(f"   ✗ MongoDB: Failed - {str(e)}")
    
    print(f"\n" + "=" * 70)
    print("🚀 System is ready. Press CTRL+C to stop.\n")
    print("=" * 70 + "\n")

def main():
    """Main entry point"""
    print_startup_info()
    
    # Start server
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )

if __name__ == "__main__":
    main()
