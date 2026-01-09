import smtplib
from email.message import EmailMessage

EMAIL_HOST = "smtp.gmail.com"
EMAIL_PORT = 587
EMAIL_USER = "java15lpa@gmail.com"
EMAIL_PASSWORD = "mqax qwhy ghjn akbx"

def send_test_email(to_email="siva.0172005@gmail.com"):
    msg = EmailMessage()
    msg["Subject"] = "🧪 Email Test Successful"
    msg["From"] = EMAIL_USER
    msg["To"] = to_email
    msg.set_content(
        "This is a test email.\n\n"
        "If you received this, Gmail SMTP configuration is working ✅"
    )

    try:
        with smtplib.SMTP(EMAIL_HOST, EMAIL_PORT) as server:
            server.starttls()
            server.login(EMAIL_USER, EMAIL_PASSWORD)
            server.send_message(msg)

        print("✅ Email sent successfully!")

    except Exception as e:
        print("❌ Failed to send email")
        print("Error:", e)


if __name__ == "__main__":
    send_test_email()
