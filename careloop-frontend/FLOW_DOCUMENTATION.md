# CareLoop - Senior Healthcare Monitoring System

## 🎯 Application Flow

### Page Navigation & Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     HealthDataContext                        │
│  (Global State: vitals, risk, alerts, patient info)        │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Header Component                          │
│  [🏠 Dashboard] [📊 Add Vitals] [🔔 Alerts] [🚨 Emergency] │
└─────────────────────────────────────────────────────────────┘

┌──────────────────┐
│ Patient Dashboard │ ◄── (Home Page)
├──────────────────┤
│ - Current vitals  │
│ - Risk score      │
│ - Risk indicator  │
│ - Alert messages  │
│ - Action buttons  │
└────────┬─────────┘
         │
         ├─── Click "Add Vitals" ───┐
         │                           ▼
         │               ┌────────────────────┐
         │               │    Add Vitals      │
         │               ├────────────────────┤
         │               │ 1. Enter 5 vitals  │
         │               │ 2. Auto-calculate  │
         │               │    risk score      │
         │               │ 3. Generate alert  │
         │               │ 4. Execute alert   │
         │               │    pipeline:       │
         │               │    • <20%: Patient │
         │               │    • <40%: + Caregiver
         │               │    • <60%: + Hospital
         │               │    • 100%: Ambulance
         │               └────────┬───────────┘
         │                        │
         │           ┌────────────┴────────────┐
         │           │                         │
         │    Normal/Mild/Moderate       Emergency (100%)
         │           │                         │
         │           └──► Save to Context      │
         │                     ▼                │
         │           Return to Dashboard       │
         │                                      ▼
         │                        ┌───────────────────────┐
         │                        │   Emergency Mode      │
         │                        ├───────────────────────┤
         │                        │ - 10s countdown       │
         │                        │ - Auto-dispatch       │
         │                        │   ambulance          │
         │                        │ - Notify all contacts│
         │                        │ - Show vitals        │
         │                        │ - Emergency actions  │
         │                        └───────────────────────┘
         │
         ├─── Click "Alerts" ───┐
         │                       ▼
         │           ┌──────────────────┐
         │           │  Alert History   │
         │           ├──────────────────┤
         │           │ - All past alerts│
         │           │ - Severity badges│
         │           │ - Actions taken  │
         │           │ - Timeline view  │
         │           └──────────────────┘
         │
         └─── Click "Emergency" ──► Goes to Emergency Mode

```

## 🔄 Data Persistence

### HealthDataContext (Global State + localStorage)

**Stored Data:**
- `currentVitals`: Latest vital signs
- `riskAnalysis`: Current risk assessment
- `alerts`: Alert history (last 50)
- `patientInfo`: Patient profile

**Auto-saved to localStorage:**
- Persists across page refreshes
- Survives browser restarts
- Synced automatically

## 📊 Page-by-Page Flow

### 1. Patient Dashboard (`/`)
**Purpose:** Main monitoring hub

**Features:**
- Displays current vitals from context
- Shows real-time risk score
- Color-coded risk indicator
- Alert messages for abnormal vitals
- Action plan recommendations
- Auto-refresh every 30 seconds
- Quick access buttons

**Navigation:**
- → Add Vitals: Record new measurements
- → Alerts: View history
- → Emergency: Panic button

---

### 2. Add Vitals (`/add-vitals`)
**Purpose:** Record vital signs & trigger alert pipeline

**Flow:**
1. User enters 5 vitals:
   - Systolic BP (40-250 mmHg)
   - Diastolic BP (30-150 mmHg)
   - Heart Rate (30-220 bpm)
   - SpO₂ (60-100%)
   - Blood Sugar (20-600 mg/dL)

2. **Real-time validation** on each field

3. **On Submit:**
   ```javascript
   Step 1: Validate inputs
   Step 2: Calculate weighted risk score (0-100)
   Step 3: Determine severity level (0-4)
   Step 4: Generate alert with notification plan
   Step 5: Save to context & localStorage
   Step 6: Execute alert pipeline
   Step 7: Display results
   ```

4. **Alert Pipeline Execution:**
   - **Level 0 (Normal)**: Log only
   - **Level 1 (<20%)**: In-app notification to patient
   - **Level 2 (<40%)**: SMS to patient + caregiver
   - **Level 3 (<60%)**: Call specialty hospital
   - **Level 4 (100%)**: **Auto-dispatch ambulance** + redirect to Emergency Mode

5. **Results Display:**
   - Risk score card with color coding
   - Individual vital risk scores
   - Alert messages
   - Generated alert details

**Navigation:**
- ← Back: Return to Dashboard
- Auto-redirect to Emergency Mode if critical

---

### 3. Emergency Mode (`/emergency`)
**Purpose:** Critical situation management

**Entry Points:**
1. Auto-redirect from Add Vitals (emergency detected)
2. Manual navigation from Dashboard
3. Direct navigation from Header

**Features:**
- **10-second countdown** for auto-ambulance dispatch
- Cancel option for false alarms
- Displays last known vitals
- Shows specialty required (Cardiology, Endocrinology, etc.)
- One-click emergency actions:
  - 🚑 Call Ambulance
  - 📞 Call Caregiver
  - 👨‍⚕️ Call Doctor
- Status tracking (who's been notified)
- Emergency instructions
- Direct call links (911, family)

**Data Source:**
- Navigation state (if coming from Add Vitals)
- Context (if direct navigation)
- localStorage fallback

**Navigation:**
- ← Back to Dashboard (after situation handled)

---

### 4. Alert History (`/alerts`)
**Purpose:** Review all past alerts

**Features:**
- Displays all alerts from context
- Rich alert cards with:
  - Severity badge
  - Timestamp
  - Critical vitals
  - Action plan
  - Notification details
- Empty state if no alerts
- Quick link to Add Vitals

**Navigation:**
- ← Back: Return to Dashboard
- → Add Vitals: Record new measurements

---

## 🧩 Component Architecture

### Reusable Components

**Button** (`/components/Button.jsx`):
- Variants: primary, secondary, danger, success, warning, ghost
- Sizes: small, medium, large
- Loading state with spinner
- Icon support
- Full-width option

**Card** (`/components/Card.jsx`):
- Variants: default, bordered, elevated, flat
- Header with title & subtitle
- Footer section
- Hoverable effect
- Customizable padding

**AlertItem** (`/components/AlertItem.jsx`):
- Displays alert with severity color
- Shows critical vitals
- Action plan list
- Notified roles
- Acknowledge/resolve actions
- Compact mode

**Header** (`/components/Header.jsx`):
- Global navigation bar
- Patient info display
- Current risk badge
- Unread alerts count
- Active page indicator
- Responsive design

---

## 🎨 Design System

### Color Palette
```css
Normal:    #10b981 (Green)
Mild:      #3b82f6 (Blue)
Moderate:  #f59e0b (Amber)
High:      #ef4444 (Red)
Emergency: #dc2626 (Dark Red)
```

### Typography
- Font Family: Segoe UI, Arial, sans-serif
- Headings: 700-800 weight
- Body: 400-500 weight
- Letter spacing: Tight for headings

### Spacing
- Base unit: 4px (0.25rem)
- Common: 8px, 12px, 16px, 24px, 32px

---

## 🔧 Technical Implementation

### State Management
- **Global State**: React Context API (`HealthDataContext`)
- **Local State**: useState for page-specific data
- **Persistence**: localStorage for data survival
- **Auto-sync**: Context updates trigger localStorage saves

### API Integration
- **Service Layer**: `/services/api.js`
- **Mock Mode**: USE_MOCK_API flag for development
- **Real API Ready**: Full API functions implemented
- **Error Handling**: Try-catch with user feedback

### Routing
- **Library**: React Router v6
- **Navigation**: useNavigate hook
- **State Passing**: location.state for page transitions
- **Fallbacks**: Context data when state unavailable

### Risk Calculation Algorithm
```javascript
Weighted Risk Score = 
  (BP Score × 0.30) +
  (HR Score × 0.25) +
  (SpO2 Score × 0.25) +
  (Sugar Score × 0.20)

Severity Thresholds:
  0-19:  Normal
  20-39: Mild
  40-59: Moderate
  60-79: High
  80+:   Emergency
```

---

## 🚀 Getting Started

### Installation
```bash
cd careloop-frontend
npm install
```

### Run Development Server
```bash
npm run dev
```

### Test the Flow

1. **Normal Flow:**
   - Go to Dashboard
   - Click "Add Vitals"
   - Enter normal values: BP 120/80, HR 75, SpO2 98, Sugar 100
   - See green "Normal" risk
   - Return to Dashboard (updated)

2. **Moderate Alert Flow:**
   - Add Vitals
   - Enter: BP 145/95, HR 90, SpO2 94, Sugar 160
   - See orange "Moderate Risk" alert
   - Check Alerts page (new alert added)

3. **Emergency Flow:**
   - Add Vitals
   - Enter: BP 185/120, HR 125, SpO2 82, Sugar 50
   - See red "Emergency" alert
   - Auto-redirect to Emergency Mode
   - 10-second countdown starts
   - Ambulance auto-dispatched

4. **Navigation Flow:**
   - Use Header navigation between pages
   - Notice persistent patient info
   - See risk badge in header
   - Check unread alerts count

---

## 📱 Responsive Design

- **Desktop (1400px+)**: Full layout with all features
- **Tablet (768-1024px)**: Stacked navigation, adjusted spacing
- **Mobile (320-768px)**: Single column, bottom navigation, touch-friendly

---

## 🔐 Security Considerations

- Patient data encrypted in localStorage (TODO)
- HTTPS required for production
- JWT authentication ready (TODO)
- HIPAA compliance considerations (TODO)

---

## 🎯 Future Enhancements

1. **Authentication System**
   - Login/logout
   - Role-based access
   - Session management

2. **Real Backend Integration**
   - Connect to actual API
   - Database persistence
   - Real-time WebSocket updates

3. **IoT Device Integration**
   - Bluetooth medical devices
   - Automatic vital collection
   - Device battery monitoring

4. **Advanced Features**
   - ML-based predictions
   - Trend analysis charts
   - Medication reminders
   - Telemedicine video calls
   - Family portal

---

## 📄 License

MIT License - Healthcare monitoring application for seniors
