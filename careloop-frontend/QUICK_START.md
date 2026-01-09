# 🚀 Quick Start Guide - CareLoop

## Test the Complete Application Flow

### 1. Start the Application

```bash
npm run dev
```

Then open http://localhost:5173 in your browser.

---

## 🎮 Testing Different Scenarios

### Method 1: Manual Entry (Best for Demo)

1. **Normal Vitals Test:**
   - Go to Dashboard
   - Click "📊 Add Vitals"
   - Enter:
     - Systolic BP: `120`
     - Diastolic BP: `80`
     - Heart Rate: `72`
     - SpO₂: `98`
     - Blood Sugar: `110`
   - Click "Submit Vitals"
   - ✅ See **Green "Normal"** risk indicator
   - Return to Dashboard (vitals saved)

2. **Moderate Alert Test:**
   - Click "📊 Add Vitals"
   - Enter:
     - Systolic BP: `145`
     - Diastolic BP: `95`
     - Heart Rate: `95`
     - SpO₂: `93`
     - Blood Sugar: `165`
   - Click "Submit Vitals"
   - ⚠️ See **Orange "Moderate Risk"** alert
   - Console shows: "Patient and Caregiver notified"
   - Check "🔔 Alerts" page to see alert added

3. **Emergency Test (🚨 THE BIG ONE):**
   - Click "📊 Add Vitals"
   - Enter:
     - Systolic BP: `185`
     - Diastolic BP: `120`
     - Heart Rate: `125`
     - SpO₂: `82`
     - Blood Sugar: `45`
   - Click "Submit Vitals"
   - 🚨 See **Red "EMERGENCY"** alert
   - **Automatic redirect** to Emergency Mode
   - **10-second countdown** starts
   - 🚑 **Ambulance auto-dispatched** at 0 seconds
   - Console shows: "EMERGENCY TRIGGERED"

---

### Method 2: Browser Console (Quick Testing)

Open browser console (F12) and run:

```javascript
// Load normal vitals
window.loadTestData('normal')
// Then refresh page (F5)

// Load emergency vitals
window.loadTestData('emergency')
// Then refresh page (F5)

// Clear all data
window.clearTestData()
// Then refresh page (F5)
```

**Available scenarios:**
- `'normal'` - All vitals in healthy range
- `'mild'` - Slight elevation (20% risk)
- `'moderate'` - Concerning levels (40% risk)
- `'high'` - Dangerous levels (60% risk)
- `'emergency'` - Critical levels (100% risk)

---

## 📱 Navigation Flow Test

### Test 1: Full Patient Journey
```
1. Start at Dashboard (shows mock vitals)
2. Click "Add Vitals" → Enter data
3. See risk analysis displayed
4. Return to Dashboard → See updated vitals
5. Click "Alerts" → See alert history
6. Click "Emergency" → See emergency interface
7. Use Header to navigate back to Dashboard
```

### Test 2: Emergency Workflow
```
1. Dashboard → "Emergency Help" button
2. See emergency mode with mock vitals
3. Click "Call Ambulance" → Confirmation dialog
4. Click "Call Caregiver" → Notification sent
5. Use "Back to Dashboard" button
```

### Test 3: Alert History
```
1. Submit 3 different vitals readings
2. Go to "Alerts" page
3. See all 3 alerts listed
4. Each shows:
   - Severity badge
   - Timestamp
   - Critical vitals
   - Actions taken
```

---

## 🧪 Testing the Alert Pipeline

### Test Each Alert Level:

**Level 1 - Mild (<20%)**
```
BP: 132/85, HR: 82, SpO2: 96, Sugar: 135
Expected: Patient notification only
```

**Level 2 - Moderate (<40%)**
```
BP: 145/95, HR: 95, SpO2: 93, Sugar: 165
Expected: Patient + Caregiver notification
```

**Level 3 - High (<60%)**
```
BP: 165/105, HR: 110, SpO2: 90, Sugar: 220
Expected: Specialty hospital + all caregivers notified
```

**Level 4 - Emergency (100%)**
```
BP: 185/120, HR: 125, SpO2: 82, Sugar: 45
Expected: Ambulance auto-dispatch + redirect to Emergency Mode
```

---

## 🎯 Feature Checklist

Test each feature:

- [ ] **Header Navigation**
  - [ ] Dashboard link works
  - [ ] Add Vitals link works
  - [ ] Alerts link shows count
  - [ ] Emergency button is red
  - [ ] Patient name displays
  - [ ] Risk badge shows in header

- [ ] **Patient Dashboard**
  - [ ] Displays current vitals
  - [ ] Shows risk score
  - [ ] Color-coded risk indicator
  - [ ] Alert messages appear
  - [ ] Action plan (for non-normal)
  - [ ] Refresh button works
  - [ ] Auto-refresh every 30s

- [ ] **Add Vitals Page**
  - [ ] Form validation works
  - [ ] Min/max values enforced
  - [ ] Loading state during submit
  - [ ] Success message displays
  - [ ] Risk analysis shows
  - [ ] Alert details display
  - [ ] Emergency auto-redirect

- [ ] **Emergency Mode**
  - [ ] 10-second countdown
  - [ ] Cancel button works
  - [ ] Ambulance dispatch
  - [ ] Caregiver notification
  - [ ] Doctor notification
  - [ ] Status tracking
  - [ ] Emergency instructions
  - [ ] Call links work

- [ ] **Alert History**
  - [ ] Shows all alerts
  - [ ] Empty state displays
  - [ ] Rich alert cards
  - [ ] Back button works
  - [ ] Add Vitals link works

- [ ] **Data Persistence**
  - [ ] Survives page refresh
  - [ ] localStorage sync works
  - [ ] Context updates correctly
  - [ ] Alert history preserved

---

## 🐛 Common Issues & Fixes

### Issue: "No vitals data available"
**Fix:** 
```javascript
// In browser console:
window.loadTestData('normal')
// Then refresh (F5)
```

### Issue: Emergency mode has no data
**Fix:** 
- Emergency mode reads from context
- First submit vitals via "Add Vitals"
- Or use: `window.loadTestData('emergency')`

### Issue: Alerts page is empty
**Fix:**
- Alerts are created when you submit vitals
- Each submission creates one alert
- Or check console for mock data

### Issue: Header not showing patient info
**Fix:**
- Patient info is hardcoded in context
- Should show "John Doe" by default
- Check if HealthDataProvider is wrapping App

---

## 📊 Console Logs to Watch

When testing, open browser console (F12) to see:

```
✅ Normal readings - no alerts needed
📱 Alerting PATIENT only
📱 Alerting PATIENT and CAREGIVER
🏥 Alerting SPECIALTY HOSPITAL + Patient + Caregiver
🚑 EMERGENCY! Calling AMBULANCE automatically
Mock: Vitals submitted: {...}
Mock: Alert created: {...}
Mock: Notification sent: {...}
Mock: EMERGENCY TRIGGERED: {...}
```

---

## 🎬 Demo Script (For Presentation)

### 30-Second Demo:
```
1. "This is CareLoop - a senior health monitoring system"
2. Show Dashboard with current vitals
3. "Let me add some new vitals" → Go to Add Vitals
4. Enter moderate values → Submit
5. "The system automatically calculated risk score"
6. "And notified the caregiver" (show console)
7. Click Alerts → "Here's the alert history"
8. "And for emergencies..." → Click Emergency button
```

### 2-Minute Demo:
```
1. Introduction to problem statement
2. Show Dashboard features
3. Enter normal vitals → Green indicator
4. Enter high vitals → Orange indicator
5. Show alert in Alerts page
6. Enter emergency vitals → 
7. Watch 10-second countdown
8. Ambulance auto-dispatched
9. Show all notification logs
10. Emphasize the 4-tier alert pipeline
```

---

## 💡 Pro Tips

1. **Keep console open** during testing to see mock API responses
2. **Use keyboard shortcuts**:
   - F5: Refresh page
   - F12: Open developer tools
   - Ctrl+Shift+C: Inspect element
3. **Test on mobile** by resizing browser window
4. **Clear data** between tests: `window.clearTestData()`
5. **Check localStorage** in DevTools → Application → Local Storage

---

## 🎨 Visual Testing

Check these visual elements:

- Risk indicators change color (Green → Blue → Orange → Red)
- Countdown animates smoothly
- Cards have hover effects
- Buttons show loading states
- Alerts have proper severity colors
- Header stays sticky on scroll
- Mobile responsive (try 375px width)

---

## ✅ Ready to Present?

Before your demo:
1. [ ] Clear browser cache
2. [ ] Close other tabs
3. [ ] Open in fullscreen (F11)
4. [ ] Have console open in side panel
5. [ ] Prepare test values on notepad
6. [ ] Test emergency flow once
7. [ ] Check audio/video if recording

---

## 🎓 Learning Flow

For new developers:
1. Start with Dashboard code
2. Study HealthDataContext
3. Follow data flow in AddVitals
4. Understand risk calculation in helpers.js
5. See how alerts are stored
6. Test Emergency Mode countdown
7. Modify constants.js thresholds
8. Add your own features!

---

**Have fun testing! 🎉**
