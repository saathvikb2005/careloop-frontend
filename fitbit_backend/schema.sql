-- CareLoop Backend Database Schema
-- PostgreSQL 14+
-- Run this script to initialize the database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (patients, caregivers, doctors)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('patient', 'caregiver', 'doctor', 'admin')),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    blood_type VARCHAR(5),
    gender VARCHAR(20),
    address TEXT,
    profile_picture_url TEXT,
    fitbit_access_token TEXT,
    fitbit_refresh_token TEXT,
    fitbit_user_id VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Caregiver relationships
CREATE TABLE caregivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    caregiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    relationship VARCHAR(100),
    invite_code VARCHAR(10) UNIQUE,
    permissions JSONB DEFAULT '{"vitals":true,"alerts":true,"medical":false,"emergency":true,"medications":false,"appointments":false,"reports":true}',
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive', 'revoked')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    accepted_at TIMESTAMP,
    UNIQUE(patient_id, caregiver_id)
);

-- Vitals history
CREATE TABLE vitals_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    systolic INTEGER,
    diastolic INTEGER,
    heart_rate INTEGER,
    spo2 DECIMAL(5,2),
    blood_sugar DECIMAL(6,2),
    temperature DECIMAL(4,2),
    weight DECIMAL(6,2),
    source VARCHAR(50) DEFAULT 'manual' CHECK (source IN ('manual', 'fitbit', 'device', 'auto')),
    notes TEXT,
    location JSONB,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Alerts history
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    alert_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('info', 'warning', 'urgent', 'critical')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    vital_type VARCHAR(50),
    vital_value DECIMAL(10,2),
    threshold_value DECIMAL(10,2),
    escalation_tier INTEGER DEFAULT 1,
    escalation_percentage INTEGER,
    is_read BOOLEAN DEFAULT false,
    is_resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMP,
    resolved_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medical conditions
CREATE TABLE medical_conditions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    diagnosis_date DATE,
    severity VARCHAR(50) CHECK (severity IN ('mild', 'moderate', 'severe', 'life-threatening')),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'monitoring')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medications
CREATE TABLE medications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    time_of_day VARCHAR(50)[] DEFAULT '{}',
    start_date DATE,
    end_date DATE,
    prescribing_doctor VARCHAR(255),
    purpose TEXT,
    side_effects TEXT,
    pills_per_bottle INTEGER,
    refill_reminder_days INTEGER DEFAULT 7,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medication logs (adherence tracking)
CREATE TABLE medication_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medication_id UUID NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    scheduled_time TIMESTAMP NOT NULL,
    taken_time TIMESTAMP,
    time_of_day VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'taken', 'missed', 'skipped')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Allergies
CREATE TABLE allergies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    allergen VARCHAR(255) NOT NULL,
    reaction TEXT,
    severity VARCHAR(50) CHECK (severity IN ('mild', 'moderate', 'severe', 'life-threatening')),
    diagnosed_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Hospitalizations
CREATE TABLE hospitalizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    hospital_name VARCHAR(255) NOT NULL,
    admission_date DATE NOT NULL,
    discharge_date DATE,
    reason TEXT NOT NULL,
    diagnosis TEXT,
    procedures TEXT,
    doctor_name VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Family history
CREATE TABLE family_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    relationship VARCHAR(100) NOT NULL,
    condition VARCHAR(255) NOT NULL,
    age_of_onset INTEGER,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Immunizations
CREATE TABLE immunizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vaccine_name VARCHAR(255) NOT NULL,
    date_administered DATE NOT NULL,
    provider VARCHAR(255),
    dose_number INTEGER,
    next_due_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Emergency contacts
CREATE TABLE emergency_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    relationship VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    address TEXT,
    is_primary BOOLEAN DEFAULT false,
    priority INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notification log
CREATE TABLE notification_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    alert_id UUID REFERENCES alerts(id) ON DELETE SET NULL,
    recipient_type VARCHAR(50) NOT NULL CHECK (recipient_type IN ('patient', 'caregiver', 'emergency_contact', 'ambulance')),
    recipient_id UUID,
    recipient_phone VARCHAR(20),
    recipient_email VARCHAR(255),
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN ('sms', 'email', 'push', 'voice', 'app')),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'bounced')),
    message_content TEXT,
    provider VARCHAR(50),
    external_id VARCHAR(255),
    error_message TEXT,
    sent_at TIMESTAMP,
    delivered_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Appointments
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    appointment_type VARCHAR(100) NOT NULL,
    scheduled_time TIMESTAMP NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'completed', 'cancelled', 'no-show')),
    location TEXT,
    notes TEXT,
    reminder_sent BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Device connections (Fitbit, other wearables)
CREATE TABLE device_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_type VARCHAR(50) NOT NULL CHECK (device_type IN ('fitbit', 'apple_watch', 'bp_monitor', 'glucose_meter', 'pulse_oximeter')),
    device_id VARCHAR(255),
    device_name VARCHAR(255),
    access_token TEXT,
    refresh_token TEXT,
    token_expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    last_sync TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_vitals_user_recorded ON vitals_history(user_id, recorded_at DESC);
CREATE INDEX idx_alerts_user_created ON alerts(user_id, created_at DESC);
CREATE INDEX idx_alerts_severity ON alerts(severity, is_resolved);
CREATE INDEX idx_caregivers_patient ON caregivers(patient_id, status);
CREATE INDEX idx_caregivers_invite ON caregivers(invite_code) WHERE status = 'pending';
CREATE INDEX idx_medications_user ON medications(user_id, status);
CREATE INDEX idx_medication_logs_medication ON medication_logs(medication_id, scheduled_time);
CREATE INDEX idx_notification_log_alert ON notification_log(alert_id, status);
CREATE INDEX idx_appointments_user ON appointments(user_id, scheduled_time);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_fitbit ON users(fitbit_user_id) WHERE fitbit_user_id IS NOT NULL;

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medical_conditions_updated_at BEFORE UPDATE ON medical_conditions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medications_updated_at BEFORE UPDATE ON medications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_allergies_updated_at BEFORE UPDATE ON allergies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hospitalizations_updated_at BEFORE UPDATE ON hospitalizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_family_history_updated_at BEFORE UPDATE ON family_history
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_immunizations_updated_at BEFORE UPDATE ON immunizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_emergency_contacts_updated_at BEFORE UPDATE ON emergency_contacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_device_connections_updated_at BEFORE UPDATE ON device_connections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Views for common queries

-- Active alerts by user
CREATE VIEW active_alerts AS
SELECT 
    a.*,
    u.first_name,
    u.last_name,
    u.email
FROM alerts a
JOIN users u ON a.user_id = u.id
WHERE a.is_resolved = false
ORDER BY a.created_at DESC;

-- Medication adherence summary
CREATE VIEW medication_adherence AS
SELECT 
    m.id AS medication_id,
    m.user_id,
    m.name AS medication_name,
    COUNT(CASE WHEN ml.status = 'taken' THEN 1 END) AS doses_taken,
    COUNT(CASE WHEN ml.status = 'missed' THEN 1 END) AS doses_missed,
    COUNT(*) AS total_doses,
    ROUND(
        (COUNT(CASE WHEN ml.status = 'taken' THEN 1 END)::DECIMAL / 
         NULLIF(COUNT(*), 0) * 100), 2
    ) AS adherence_percentage
FROM medications m
LEFT JOIN medication_logs ml ON m.id = ml.medication_id
WHERE ml.scheduled_time >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY m.id, m.user_id, m.name;

-- Patient caregiver network
CREATE VIEW patient_caregiver_network AS
SELECT 
    c.patient_id,
    p.first_name AS patient_first_name,
    p.last_name AS patient_last_name,
    p.email AS patient_email,
    c.caregiver_id,
    cg.first_name AS caregiver_first_name,
    cg.last_name AS caregiver_last_name,
    cg.email AS caregiver_email,
    c.relationship,
    c.permissions,
    c.status,
    c.created_at
FROM caregivers c
JOIN users p ON c.patient_id = p.id
JOIN users cg ON c.caregiver_id = cg.id
WHERE c.status = 'active';

-- Recent vitals summary
CREATE VIEW recent_vitals_summary AS
SELECT 
    user_id,
    AVG(systolic) AS avg_systolic,
    AVG(diastolic) AS avg_diastolic,
    AVG(heart_rate) AS avg_heart_rate,
    AVG(spo2) AS avg_spo2,
    AVG(blood_sugar) AS avg_blood_sugar,
    COUNT(*) AS reading_count,
    MAX(recorded_at) AS last_reading
FROM vitals_history
WHERE recorded_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY user_id;

-- Sample data for testing (optional)
-- Uncomment to insert test data

-- INSERT INTO users (email, password_hash, role, first_name, last_name, phone, date_of_birth, blood_type) VALUES
-- ('patient@test.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWEgzBiq', 'patient', 'John', 'Doe', '555-0100', '1950-01-15', 'O+'),
-- ('caregiver@test.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWEgzBiq', 'caregiver', 'Jane', 'Smith', '555-0101', '1975-05-20', 'A+'),
-- ('doctor@test.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWEgzBiq', 'doctor', 'Dr. Sarah', 'Johnson', '555-0102', '1980-08-10', 'B+');
