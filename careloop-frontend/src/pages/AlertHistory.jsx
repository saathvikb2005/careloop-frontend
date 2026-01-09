import React from "react";
import { useNavigate } from "react-router-dom";
import "./AlertHistory.css";
import { useHealthData } from "../context/HealthDataContext";
import AlertItem from "../components/AlertItem";
import Button from "../components/Button";
import Card from "../components/Card";
import Header from "../components/Header";
import Breadcrumbs from "../components/Breadcrumbs";

const AlertHistory = () => {
  const navigate = useNavigate();
  const { alerts } = useHealthData();

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="alert-history">
      <div className="alert-history-header">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          icon="←"
        >
          Back
        </Button>
        <h1 className="page-title">Alert History</h1>
      </div>

      {alerts.length === 0 ? (
        <Card className="no-alerts-card">
          <div className="no-alerts-state">
            <span className="no-alerts-icon">📋</span>
            <h3>No Alerts Yet</h3>
            <p>Your alert history will appear here when vitals are submitted.</p>
            <Button
              variant="primary"
              onClick={() => navigate("/add-vitals")}
              style={{ marginTop: '16px' }}
            >
              Add Vitals Now
            </Button>
          </div>
        </Card>
      ) : (
        <div className="alerts-list">
          <div className="alerts-summary">
            <Card variant="flat" padding="small">
              <p className="summary-text">
                Showing <strong>{alerts.length}</strong> alert{alerts.length !== 1 ? 's' : ''}
              </p>
            </Card>
          </div>

          {alerts.map((alert) => (
            <AlertItem 
              key={alert.id} 
              alert={alert}
              showActions={false}
            />
          ))}
        </div>
      )}
      </div>
    </>
  );
};

export default AlertHistory;
