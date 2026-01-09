from twilio.rest import Client

# 🔹 Twilio credentials
ACCOUNT_SID = "AC78b97a69399d9c31745f6c378d643b2d"
AUTH_TOKEN = "6883666c911cb5afc66abe26e1fb2bed"
FROM_NUMBER = "+14197575069"

# 🔹 Receiver number (must be verified in trial)
TO_NUMBER = "+916301124757"


def generate_emergency_sms():
    return (
        "🚨 EMERGENCY ALERT 🚨\n"
        "Immediate medical attention required\n\n"

        "👤 Patient Details\n"
        "Name: Delayed Test Patient\n"
        "Emergency Type: Delayed Test Emergency\n"
        "Alert Time: 09/01/2026, 05:14 PM\n"
        "Location: Emergency Test Location, Delhi\n\n"

        "📍 View Location:\n"
        "https://maps.google.com/?q=Emergency+Test+Location+Delhi\n\n"

        "📊 Recent Vital Signs\n"
        "• Heart Rate: 140 bpm (CRITICAL)\n"
        "  Recorded at: 05:14 PM\n\n"

        "📞 Emergency Services (India)\n"
        "Police: 100 | Fire: 101\n"
        "Ambulance: 108 | Unified: 112\n\n"

        "⚠️ This is an automated emergency alert from\n"
        "CareLoop Health Monitoring System.\n\n"

        "Please respond immediately and contact emergency "
        "services if required."
    )


# 🔹 Send SMS
client = Client(ACCOUNT_SID, AUTH_TOKEN)

message = client.messages.create(
    body=generate_emergency_sms(),
    from_=FROM_NUMBER,
    to=TO_NUMBER
)

print("✅ Emergency alert sent successfully")
print("📨 Message SID:", message.sid)
