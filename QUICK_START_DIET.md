# 🚀 QUICK START - Diet Predictor Integration

## ⚡ Start Everything (One Command)
```powershell
.\start-all-servers.ps1
```
This opens 3 PowerShell windows for each server.

---

## 📍 Server Ports
- 🥗 **Diet Predictor API**: http://127.0.0.1:8485
- 💊 **Node.js Backend**: http://localhost:8001
- ⚛️ **React Frontend**: http://localhost:5174

---

## 🔧 Manual Start (If Needed)

### Terminal 1 - Python API
```powershell
python diet_predictor_api.py
```

### Terminal 2 - Node Backend
```powershell
cd careloop-backend
node server.js
```

### Terminal 3 - React Frontend
```powershell
cd MEDTECH/healthcare-frontend
npm run dev
```

---

## 🎯 Access Diet Predictor

1. Open: http://localhost:5174
2. Navigate to: **AI Health Assistant** page
3. Click: **Diet Predictor** tab (4th tab with 🍴 icon)
4. Fill form and click **Generate Personalized Plan**

---

## 📦 First Time Setup

```powershell
# Install Python packages
pip install -r diet_requirements.txt

# Install Node backend packages
cd careloop-backend
npm install

# Install React frontend packages
cd ../MEDTECH/healthcare-frontend
npm install
```

---

## 🧪 Quick Test

```powershell
# Test Python API
curl http://127.0.0.1:8485/

# Test Node Backend
curl http://localhost:8001/health

# Test Frontend
# Open browser: http://localhost:5174
```

---

## 📚 Documentation Files

- **COMPLETE_SETUP_GUIDE.md** - Full installation & usage guide
- **DIET_PREDICTOR_INTEGRATION.md** - Technical integration details
- **start-all-servers.ps1** - Automated startup script

---

## 🎉 That's It!

Your Diet Predictor is integrated and ready to use! 🥗

