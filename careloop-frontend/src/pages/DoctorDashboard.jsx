import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./DoctorDashboard.css";
import Header from "../components/Header";
import Breadcrumbs from "../components/Breadcrumbs";
import Card from "../components/Card";
import Button from "../components/Button";
import { useHealthData } from "../context/HealthDataContext";
import {
  getSeverityLabel,
  formatTimestamp,
  calculateVitalRisk,
} from "../utils/helpers";
import { DISEASE_SPECIALTIES } from "../utils/constants";

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const { currentVitals, alerts, riskAnalysis, patientInfo } = useHealthData();
  const [activeTab, setActiveTab] = useState("overview");

  // Get high-risk alerts only (severity >= 2)
  const highRiskAlerts = alerts.filter((alert) => alert.severity >= 2);

  // Get critical vitals (risk >= 60%)
  const criticalVitals = currentVitals
    ? [
        {
          name: "Blood Pressure",
          value: `${currentVitals.systolic}/${currentVitals.diastolic}`,
          risk: Math.max(
            calculateVitalRisk("systolic", currentVitals.systolic),
            calculateVitalRisk("diastolic", currentVitals.diastolic)
          ),
        },
        {
          name: "Heart Rate",
          value: currentVitals.heartRate,
          risk: calculateVitalRisk("heartRate", currentVitals.heartRate),
        },
        {
          name: "SpO₂",
          value: currentVitals.spo2,
          risk: calculateVitalRisk("spo2", currentVitals.spo2),
        },
        {
          name: "Blood Sugar",
          value: currentVitals.bloodSugar,
          risk: calculateVitalRisk("bloodSugar", currentVitals.bloodSugar),
        },
      ].filter((vital) => vital.risk >= 60)
    : [];

  const handleViewPatient = () => {
    navigate("/");
  };

  const handlePrescribe = () => {
    alert("📝 Prescription module coming soon!");
  };

  const handleScheduleVisit = () => {
    alert("📅 Visit scheduling module coming soon!");
  };

  const getSeverityClass = (severity) => {
    if (severity === 0) return "severity-normal";
    if (severity === 1) return "severity-mild";
    if (severity === 2) return "severity-moderate";
    if (severity === 3) return "severity-high";
    return "severity-emergency";
  };

  // Generate AI-based clinical insights
  const generateClinicalInsight = () => {
    if (!currentVitals) return "No recent vitals data available.";

    const insights = [];
    
    if (currentVitals.systolic >= 160 || currentVitals.diastolic >= 100) {
      insights.push(
        "⚠️ Hypertensive urgency detected. Consider immediate BP management."
      );
    }
    
    if (currentVitals.spo2 < 92) {
      insights.push(
        "🫁 Low oxygen saturation. Check for respiratory issues or COPD exacerbation."
      );
    }
    
    if (currentVitals.bloodSugar > 200 || currentVitals.bloodSugar < 70) {
      insights.push(
        "💉 Abnormal glucose levels. Review diabetic medication regimen."
      );
    }
    
    if (currentVitals.heartRate > 100) {
      insights.push(
        "❤️ Tachycardia observed. Rule out infection, pain, or cardiac issues."
      );
    }

    if (insights.length === 0) {
      return "✅ Patient vitals are within acceptable ranges. Continue regular monitoring.";
    }

    return insights.join(" ");
  };

  return (
    <>
      <Header showNav={true} role="doctor" />
      <Breadcrumbs />
      <div className="doctor-dashboard">
        <div className="dashboard-header">
          <div>
            <h1 className="page-title">🩺 Doctor Dashboard</h1>
            <p className="subtitle">
              Patient: <strong>{patientInfo.name}</strong> (Age: {patientInfo.age}
              , {patientInfo.gender})
            </p>
          </div>
          <div className="header-actions">
            <Button variant="secondary" onClick={handleViewPatient}>
              View Patient Dashboard
            </Button>
            <Button variant="success" onClick={handlePrescribe}>
              📝 Prescribe
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>
          <button
            className={`tab ${activeTab === "vitals" ? "active" : ""}`}
            onClick={() => setActiveTab("vitals")}
          >
            Vitals Analysis
          </button>
          <button
            className={`tab ${activeTab === "alerts" ? "active" : ""}`}
            onClick={() => setActiveTab("alerts")}
          >
            Alert History ({highRiskAlerts.length})
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            {/* Risk Summary */}
            <div className="risk-summary">
              <Card variant="elevated">
                <div className="summary-grid">
                  <div className="summary-item">
                    <div
                      className={`summary-value ${getSeverityClass(
                        riskAnalysis.severity
                      )}`}
                    >
                      {riskAnalysis.overallRisk || 0}%
                    </div>
                    <div className="summary-label">Risk Score</div>
                  </div>
                  <div className="summary-item">
                    <div className="summary-value">
                      {getSeverityLabel(riskAnalysis.severity)}
                    </div>
                    <div className="summary-label">Status</div>
                  </div>
                  <div className="summary-item">
                    <div className="summary-value danger">
                      {criticalVitals.length}
                    </div>
                    <div className="summary-label">Critical Vitals</div>
                  </div>
                  <div className="summary-item">
                    <div className="summary-value warning">
                      {highRiskAlerts.length}
                    </div>
                    <div className="summary-label">High-Risk Alerts</div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Clinical Insight */}
            <div className="clinical-insight-section">
              <h2 className="section-title">🧠 AI Clinical Insight</h2>
              <Card variant="bordered">
                <div className="clinical-insight">{generateClinicalInsight()}</div>
              </Card>
            </div>

            {/* Recommended Specialty */}
            {riskAnalysis.recommendedSpecialty && (
              <div className="specialty-section">
                <h2 className="section-title">🏥 Recommended Specialty</h2>
                <Card>
                  <div className="specialty-card">
                    <span className="specialty-name">
                      {riskAnalysis.recommendedSpecialty}
                    </span>
                    {DISEASE_SPECIALTIES[riskAnalysis.recommendedSpecialty] && (
                      <ul className="specialty-reasons">
                        {DISEASE_SPECIALTIES[
                          riskAnalysis.recommendedSpecialty
                        ].map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* Quick Actions */}
            <div className="quick-actions-section">
              <h2 className="section-title">⚡ Quick Actions</h2>
              <div className="actions-grid">
                <Button variant="primary" onClick={handlePrescribe}>
                  📝 Write Prescription
                </Button>
                <Button variant="secondary" onClick={handleScheduleVisit}>
                  📅 Schedule Visit
                </Button>
                <Button
                  variant="warning"
                  onClick={() => navigate("/add-vitals")}
                >
                  📊 Add Manual Vitals
                </Button>
                <Button variant="danger" onClick={() => navigate("/emergency")}>
                  🚨 Trigger Emergency
                </Button>
              </div>
            </div>
          </>
        )}

        {/* Vitals Analysis Tab */}
        {activeTab === "vitals" && currentVitals && (
          <div className="vitals-analysis">
            <Card>
              <div className="vitals-detail-grid">
                <div className="vital-detail">
                  <div className="vital-header">
                    <span className="vital-name">Blood Pressure</span>
                    <span
                      className={`vital-risk ${
                        calculateVitalRisk("systolic", currentVitals.systolic) >=
                        60
                          ? "high"
                          : ""
                      }`}
                    >
                      Risk:{" "}
                      {Math.max(
                        calculateVitalRisk("systolic", currentVitals.systolic),
                        calculateVitalRisk("diastolic", currentVitals.diastolic)
                      )}
                      %
                    </span>
                  </div>
                  <div className="vital-value-large">
                    {currentVitals.systolic}/{currentVitals.diastolic} mmHg
                  </div>
                  <div className="vital-range">Normal: 90-120 / 60-80 mmHg</div>
                </div>

                <div className="vital-detail">
                  <div className="vital-header">
                    <span className="vital-name">Heart Rate</span>
                    <span
                      className={`vital-risk ${
                        calculateVitalRisk(
                          "heartRate",
                          currentVitals.heartRate
                        ) >= 60
                          ? "high"
                          : ""
                      }`}
                    >
                      Risk:{" "}
                      {calculateVitalRisk("heartRate", currentVitals.heartRate)}%
                    </span>
                  </div>
                  <div className="vital-value-large">
                    {currentVitals.heartRate} bpm
                  </div>
                  <div className="vital-range">Normal: 60-100 bpm</div>
                </div>

                <div className="vital-detail">
                  <div className="vital-header">
                    <span className="vital-name">SpO₂</span>
                    <span
                      className={`vital-risk ${
                        calculateVitalRisk("spo2", currentVitals.spo2) >= 60
                          ? "high"
                          : ""
                      }`}
                    >
                      Risk: {calculateVitalRisk("spo2", currentVitals.spo2)}%
                    </span>
                  </div>
                  <div className="vital-value-large">{currentVitals.spo2}%</div>
                  <div className="vital-range">Normal: 95-100%</div>
                </div>

                <div className="vital-detail">
                  <div className="vital-header">
                    <span className="vital-name">Blood Sugar</span>
                    <span
                      className={`vital-risk ${
                        calculateVitalRisk(
                          "bloodSugar",
                          currentVitals.bloodSugar
                        ) >= 60
                          ? "high"
                          : ""
                      }`}
                    >
                      Risk:{" "}
                      {calculateVitalRisk(
                        "bloodSugar",
                        currentVitals.bloodSugar
                      )}
                      %
                    </span>
                  </div>
                  <div className="vital-value-large">
                    {currentVitals.bloodSugar} mg/dL
                  </div>
                  <div className="vital-range">Normal: 70-140 mg/dL</div>
                </div>
              </div>
              <div className="vitals-timestamp">
                Last updated: {formatTimestamp(currentVitals.timestamp)}
              </div>
            </Card>
          </div>
        )}

        {/* Alert History Tab */}
        {activeTab === "alerts" && (
          <div className="alerts-history">
            {highRiskAlerts.length === 0 ? (
              <Card>
                <div className="empty-state">
                  <p>✅ No high-risk alerts on record.</p>
                </div>
              </Card>
            ) : (
              <div className="alerts-list">
                {highRiskAlerts.map((alert) => (
                  <Card key={alert.id} variant="bordered">
                    <div className="alert-card">
                      <div className="alert-header">
                        <span
                          className={`severity-badge ${getSeverityClass(
                            alert.severity
                          )}`}
                        >
                          {getSeverityLabel(alert.severity)}
                        </span>
                        <span className="alert-time">
                          {formatTimestamp(alert.timestamp)}
                        </span>
                      </div>
                      <div className="alert-message">{alert.message}</div>
                      {alert.criticalVitals && (
                        <div className="critical-vitals">
                          <strong>Critical Vitals:</strong>
                          <ul>
                            {alert.criticalVitals.map((vital, idx) => (
                              <li key={idx}>
                                {vital.name}: {vital.value} (Risk: {vital.risk}%)
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default DoctorDashboard;
