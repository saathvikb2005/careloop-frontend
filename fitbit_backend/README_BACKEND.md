# CareLoop Backend Setup Guide

## Overview
CareLoop backend API built with FastAPI, PostgreSQL, and integrated notification services (Twilio, SendGrid, Firebase).

## Prerequisites

- Python 3.9+
- PostgreSQL 14+
- pip (Python package manager)

## Installation

### 1. Install Python Dependencies

```bash
cd fitbit_backend
pip install -r requirements.txt
```

### 2. Setup PostgreSQL Database

#### Install PostgreSQL
- Windows: Download from https://www.postgresql.org/download/windows/
- macOS: `brew install postgresql@14`
- Linux: `sudo apt-get install postgresql-14`

#### Create Database

```bash
# Access PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE careloop;

# Exit psql
\q

# Run schema
psql -U postgres -d careloop -f schema.sql
```

### 3. Configure Environment Variables

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your credentials
# At minimum, set:
# - DB_PASSWORD (your PostgreSQL password)
# - JWT_SECRET (generate a random secure string)
```

### 4. Run the Backend

```bash
# Development mode with auto-reload
uvicorn main_enhanced:app --reload --port 8000

# Production mode
uvicorn main_enhanced:app --host 0.0.0.0 --port 8000 --workers 4
```

The API will be available at `http://localhost:8000`

## API Documentation

Once running, access interactive API docs at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login (returns JWT token)
- `GET /auth/me` - Get current user info (requires auth)

### Vitals
- `POST /vitals` - Record new vitals
- `GET /vitals?days=7` - Get vitals history

### Alerts
- `POST /alerts` - Create alert
- `GET /alerts` - Get alerts
- `PATCH /alerts/{id}/read` - Mark alert as read

### Caregivers
- `POST /caregivers/invite` - Invite caregiver
- `GET /caregivers` - Get user's caregivers

### Medications
- `POST /medications` - Add medication
- `GET /medications` - Get active medications

### Medical History
- `POST /medical/conditions` - Add medical condition
- `GET /medical/conditions` - Get conditions
- `POST /medical/allergies` - Add allergy
- `GET /medical/allergies` - Get allergies

### Emergency Contacts
- `POST /emergency-contacts` - Add emergency contact
- `GET /emergency-contacts` - Get emergency contacts

### Notifications
- `POST /notifications/send` - Send notification (SMS/Email/Push)

### Fitbit OAuth
- `GET /login` - Start Fitbit OAuth flow
- `GET /callback` - Fitbit OAuth callback

## Database Schema

The database includes the following tables:
- `users` - Patient, caregiver, doctor accounts
- `caregivers` - Caregiver relationships with permissions
- `vitals_history` - Vital signs records
- `alerts` - Alert notifications
- `medical_conditions` - Medical conditions
- `medications` - Medication records
- `medication_logs` - Medication adherence tracking
- `allergies` - Allergy information
- `hospitalizations` - Hospitalization history
- `family_history` - Family medical history
- `immunizations` - Vaccination records
- `emergency_contacts` - Emergency contact information
- `notification_log` - Notification delivery tracking
- `appointments` - Medical appointments
- `device_connections` - Wearable device connections

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Get a token by calling `/auth/login` or `/auth/register`.

## Notification Services (Optional)

### Twilio (SMS & Voice)
1. Sign up at https://www.twilio.com
2. Get your Account SID and Auth Token
3. Add to `.env`:
   ```
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

### SendGrid (Email)
1. Sign up at https://sendgrid.com
2. Create an API key
3. Add to `.env`:
   ```
   SENDGRID_API_KEY=your_api_key
   SENDGRID_FROM_EMAIL=noreply@careloop.com
   ```

### Firebase (Push Notifications)
1. Create a Firebase project at https://console.firebase.google.com
2. Download service account JSON
3. Add to `.env`:
   ```
   FIREBASE_CREDENTIALS_PATH=/path/to/firebase-credentials.json
   ```

## Testing

```bash
# Run tests (if implemented)
pytest

# Test API manually
curl http://localhost:8000/health
```

## Production Deployment

### Using Docker (Recommended)

```dockerfile
# Dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main_enhanced:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
# Build and run
docker build -t careloop-backend .
docker run -p 8000:8000 --env-file .env careloop-backend
```

### Environment Variables for Production
- Set `DEBUG=false`
- Set `ENV=production`
- Use strong `JWT_SECRET`
- Use HTTPS in production
- Configure proper CORS origins

## Troubleshooting

### Database Connection Failed
- Check PostgreSQL is running: `pg_isready`
- Verify credentials in `.env`
- Check firewall allows port 5432

### Module Import Errors
- Ensure all packages installed: `pip install -r requirements.txt`
- Check Python version: `python --version` (must be 3.9+)

### JWT Token Errors
- Token expired - login again to get new token
- Invalid token - check Authorization header format

## Development

### Code Structure
```
fitbit_backend/
├── main_enhanced.py      # Main API application
├── schema.sql            # Database schema
├── requirements.txt      # Python dependencies
├── .env.example         # Environment template
├── device_api.py        # Device integration (if exists)
└── README_BACKEND.md    # This file
```

### Adding New Endpoints

1. Define Pydantic model for request/response
2. Create route function with `@app.post()` or `@app.get()`
3. Add database query using asyncpg
4. Add JWT authentication with `Depends(verify_token)` if needed

### Database Migrations

For schema changes:
1. Modify `schema.sql`
2. Create migration SQL file
3. Run: `psql -U postgres -d careloop -f migration.sql`

## Security Notes

- Never commit `.env` file
- Use environment variables for all secrets
- Implement rate limiting in production
- Use HTTPS in production
- Regularly update dependencies
- Hash all passwords (using bcrypt)
- Validate all user inputs
- Use parameterized queries (prevents SQL injection)

## Support

For issues or questions:
- Check logs: Backend will print errors to console
- Review API docs: http://localhost:8000/docs
- Check database connection: `GET /health`

## License

MIT License - CareLoop 2024
