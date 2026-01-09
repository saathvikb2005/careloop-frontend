# CareLoop Backend

Node.js/Express.js backend for the CareLoop healthcare monitoring application with MongoDB database.

## Features

- **User Management**: Registration, authentication, and profile management
- **Emergency System**: Emergency activation, location tracking, and response coordination
- **Alert Management**: Health alerts, notifications, and escalation
- **Medical Records**: Medical history, conditions, medications, and vitals
- **Security**: JWT authentication, rate limiting, input validation
- **Database**: MongoDB with Mongoose ODM

## Architecture

- **Frontend**: React.js (careloop-frontend/) - Port 5173
- **Main Backend**: Node.js/Express (careloop-backend/) - Port 8001  
- **Vitals Backend**: Python/FastAPI (fitbit_backend/) - Port 8000 (Fitbit integration only)

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Required variables:
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_REFRESH_SECRET`: JWT refresh token secret
- `FRONTEND_URL`: Frontend application URL

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /refresh` - Refresh access token
- `POST /logout` - User logout
- `GET /verify-token` - Verify token validity

### Users (`/api/users`)
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile

### Emergency (`/api/emergency`)
- `POST /activate` - Activate emergency mode
- `POST /:id/contact-services` - Contact emergency services
- `POST /:id/resolve` - Resolve emergency
- `GET /active` - Get active emergencies
- `GET /:id` - Get emergency details
- `GET /history` - Get emergency history

### Alerts (`/api/alerts`)
- `GET /` - Get user alerts
- `PUT /:id/acknowledge` - Acknowledge alert

### Medical (`/api/medical`)
- `GET /history` - Get medical history

## Database Schema

### User Model
- Personal information (name, contact, medical info)
- Authentication (email, password, role)
- Emergency settings and caregiver connections
- Fitbit integration

### Emergency Model
- Emergency activation and tracking
- Location data and patient information
- Emergency services coordination
- Timeline and resolution tracking

### Alert Model
- Health and system alerts
- Severity and priority management
- Notification tracking
- Auto-escalation support

### Medical History Model
- Medical records and conditions
- Medication tracking
- Lab results and procedures
- Provider information

## Security Features

- JWT-based authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting on authentication routes
- Input validation and sanitization
- CORS protection
- Security headers with Helmet
- Account lockout after failed attempts

## Development

```bash
# Run with auto-reload
npm run dev

# View logs
tail -f logs/combined.log

# MongoDB connection test
node -e "require('./config/database').connectDB().then(() => console.log('Connected'))"
```

## Production Deployment

1. Set environment to production: `NODE_ENV=production`
2. Configure production MongoDB URI
3. Set secure JWT secrets
4. Enable HTTPS
5. Configure reverse proxy (nginx)
6. Set up process manager (PM2)

## Health Checks

- `GET /health` - Detailed health status with database connection
- `GET /api/health` - Simple API status check