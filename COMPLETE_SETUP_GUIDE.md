# 🚀 COMPLETE SETUP GUIDE - CareLoop with AI Diet Predictor

This guide will help you run the complete CareLoop application with all three servers:
1. **React Frontend** (Vite) - Port 5174
2. **Node.js Backend** - Port 8001  
3. **Python Diet Predictor API** - Port 8485

---

## 📋 Prerequisites

- Node.js (v16 or higher)
- Python (v3.8 or higher)
- MongoDB Atlas account (for backend database)
- Git Bash or PowerShell

---

## 🔧 Installation Steps

### 1️⃣ Install Python Dependencies (Diet Predictor API)

```bash
# Navigate to project root
cd d:/careloop-frontend

# Install Python packages
pip install -r diet_requirements.txt
```

### 2️⃣ Install Node.js Dependencies (Backend)

```bash
# Navigate to backend
cd careloop-backend

# Install packages
npm install
```

### 3️⃣ Install React Dependencies (Frontend)

```bash
# Navigate to frontend
cd ../MEDTECH/healthcare-frontend

# Install packages
npm install
```

---

## 🚀 Running the Application

### **Option A: Run All Servers Manually (3 Terminals)**

#### Terminal 1: Python Diet Predictor API
```powershell
# From project root (d:/careloop-frontend)
python diet_predictor_api.py
```
✅ Server runs on: **http://127.0.0.1:8485**
- API Documentation: http://127.0.0.1:8485/apidocs

#### Terminal 2: Node.js Backend
```powershell
# Navigate to backend
cd d:/careloop-frontend/careloop-backend

# Start server
node server.js
# OR use nodemon for auto-restart
nodemon server.js
```
✅ Server runs on: **http://localhost:8001**
- Health check: http://localhost:8001/health

#### Terminal 3: React Frontend
```powershell
# Navigate to frontend
cd d:/careloop-frontend/MEDTECH/healthcare-frontend

# Start development server
npm run dev
```
✅ Frontend runs on: **http://localhost:5174**

---

### **Option B: Run All Servers with PowerShell Script**

Create a file `start-all-servers.ps1` in the project root:

```powershell
# start-all-servers.ps1
Write-Host "🚀 Starting CareLoop Application..." -ForegroundColor Green

# Start Python Diet Predictor API in background
Write-Host "`n1️⃣ Starting Diet Predictor API (Port 8485)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; python diet_predictor_api.py"
Start-Sleep -Seconds 3

# Start Node.js Backend in background
Write-Host "2️⃣ Starting Node.js Backend (Port 8001)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\careloop-backend'; node server.js"
Start-Sleep -Seconds 2

# Start React Frontend in current window
Write-Host "3️⃣ Starting React Frontend (Port 5174)..." -ForegroundColor Cyan
cd "MEDTECH\healthcare-frontend"
npm run dev
```

Run with:
```powershell
.\start-all-servers.ps1
```

---

## 🧪 Testing the Integration

### 1. Test Diet Predictor API (Python Backend)
```powershell
# Test health endpoint
curl http://127.0.0.1:8485/

# Test prediction
Invoke-RestMethod -Uri "http://127.0.0.1:8485/predict" -Method Post -Body (@{
    Age = 30
    BMI = 24.5
    ActivityLevel = "Moderate"
    Diabetes = $false
    Hypertension = $false
} | ConvertTo-Json) -ContentType "application/json"
```

### 2. Test Node.js Backend
```powershell
# Health check
curl http://localhost:8001/health

# Test login
Invoke-RestMethod -Uri "http://localhost:8001/api/auth/login" -Method Post -Body (@{
    phone = "+919876543210"
    password = "password123"
} | ConvertTo-Json) -ContentType "application/json"
```

### 3. Test Frontend
Open browser: **http://localhost:5174**
- Navigate to: AI Health Assistant → Diet Predictor tab
- Fill in the form (Age, BMI, Activity Level, Health Conditions)
- Click "Generate Personalized Plan"
- You should see AI-generated diet recommendations

---

## 📂 Project Structure

```
careloop-frontend/
├── diet_predictor_api.py          # ✅ Python ML backend (Port 8485)
├── diet_requirements.txt          # Python dependencies
├── start-all-servers.ps1          # PowerShell startup script
│
├── careloop-backend/              # Node.js backend (Port 8001)
│   ├── server.js
│   ├── routes/
│   ├── models/
│   ├── services/
│   │   ├── emailService.js
│   │   ├── smsService.js
│   │   └── notificationOrchestrator.js
│   └── .env                       # MongoDB, Twilio, Gmail credentials
│
└── MEDTECH/healthcare-frontend/   # React frontend (Port 5174)
    ├── src/
    │   ├── pages/
    │   │   ├── AIHealthAssistant.jsx   # ✅ Diet Predictor integrated
    │   │   ├── AIHealthAssistant.css
    │   │   ├── EmergencyMode.jsx
    │   │   └── ...
    │   └── components/
    │       ├── AmbulanceHelp.jsx
    │       └── ...
    └── package.json
```

---

## 🎯 Feature Overview

### 🥗 AI Diet Predictor (NEW!)
- **Location**: AI Health Assistant → Diet Predictor tab
- **Features**:
  - Input: Age, BMI, Activity Level, Health Conditions (Diabetes, Hypertension)
  - Output: Personalized diet plan with confidence scores
  - Food suggestions tailored to health conditions
  - ML-powered predictions using Random Forest Classifier

### 🚑 Emergency System
- **Location**: Emergency Mode page
- **Features**:
  - 10-second countdown before auto-notifications
  - SMS + Email to caregivers and emergency contacts
  - Device GPS location detection
  - Hospital search with Geoapify API
  - One-click ambulance calling

### 💊 Health Monitoring
- Vitals tracking (Blood Pressure, Glucose, Heart Rate, etc.)
- Medication tracker with reminders
- Caregiver-Patient relationship management
- Medical history CRUD operations

### 🤖 AI Health Assistant
- AI Chat for health questions
- Symptom checker with urgency analysis
- Health insights dashboard
- **Diet Predictor** (ML-powered nutrition planning)

---

## 🔐 Environment Variables

### Backend (.env in careloop-backend/)
```env
# MongoDB
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key

# Twilio (SMS)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Gmail (Email)
GMAIL_USER=your_gmail@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password

# Server
PORT=8001
NODE_ENV=development
```

### Frontend (Optional - .env in MEDTECH/healthcare-frontend/)
```env
VITE_API_URL=http://localhost:8001
VITE_ML_API_URL=http://127.0.0.1:8485
```

---

## ✅ Verification Checklist

- [ ] Python Diet Predictor API running on port 8485
- [ ] Node.js Backend running on port 8001
- [ ] React Frontend running on port 5174
- [ ] MongoDB Atlas connection successful
- [ ] Diet Predictor tab visible in AI Health Assistant
- [ ] Form submission returns diet recommendations
- [ ] Emergency notifications working (SMS + Email)
- [ ] Ambulance help widget functional

---

## 🐛 Troubleshooting

### Issue: Python API fails to start
```bash
# Check Python version
python --version  # Should be 3.8+

# Reinstall dependencies
pip install -r diet_requirements.txt --upgrade
```

### Issue: Backend can't connect to MongoDB
- Check MongoDB Atlas whitelist IP (0.0.0.0/0 for development)
- Verify MONGODB_URI in .env file
- Check network connection

### Issue: Frontend can't reach APIs
- Verify all servers are running
- Check CORS settings in both backends
- Inspect browser console for errors
- Verify ports 5174, 8001, 8485 are not blocked

### Issue: Diet Predictor shows "Backend not running"
- Ensure Python API is running: `curl http://127.0.0.1:8485/`
- Check if port 8485 is already in use
- Restart Python API with `python diet_predictor_api.py`

---

## 📝 API Endpoints

### Python Diet Predictor API (Port 8485)
```
GET  /              - API info
GET  /classes       - Available diet plans
GET  /metrics       - Model accuracy metrics
POST /predict       - Get diet recommendation
GET  /apidocs       - Swagger documentation
```

### Node.js Backend (Port 8001)
```
POST /api/auth/register          - User registration
POST /api/auth/login             - User login
GET  /api/vitals                 - Get vitals history
POST /api/vitals                 - Add vitals
POST /api/emergency/activate     - Activate emergency mode
GET  /api/emergency/contacts     - Get emergency contacts
POST /api/emergency/test-notification - Test notifications
```

---

## 🎉 Success!

If all servers are running, you should see:

1. **Python API**: 
   ```
   🥗 DIET PREDICTOR API - AI-POWERED NUTRITION PLANNING
   ✅ Model trained successfully
   📊 Test accuracy: 0.9xxx
   🌐 Server running on: http://127.0.0.1:8485
   ```

2. **Node Backend**:
   ```
   ✅ Connected to MongoDB Atlas
   🚀 Server running on port 8001
   ```

3. **React Frontend**:
   ```
   ➜  Local:   http://localhost:5174/
   ➜  Network: use --host to expose
   ```

Now navigate to **http://localhost:5174** and explore the complete CareLoop application!

---

## 📞 Support

For issues or questions:
- Check the browser console for frontend errors
- Check terminal output for backend errors
- Verify all environment variables are set correctly
- Ensure all dependencies are installed

Happy coding! 🚀
