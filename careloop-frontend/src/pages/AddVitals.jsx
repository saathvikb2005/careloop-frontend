import React, { useEffect, useMemo, useRef, useState } from "react";
import { triggerRiskAssessmentNotifications } from "../services/NotificationService";

/**
 * Single-file UI for MEDTECH/risk_assessment_system backend.
 *
 * Backend base URL default: http://127.0.0.1:8000
 *
 * Supported calls (as implemented in src/main.py):
 * - POST /assess-risk?create_alert=true|false
 * - POST /assess-and-alert
 * - POST /batch-assess-risk
 * - POST /assess-risk-from-db?user_id=...&patient_id=...&limit=...
 * - POST /vitals/create
 * - GET  /vitals/patient/{patient_id}?limit=...
 * - GET  /vitals/user/{user_id}?limit=...
 * - GET  /vitals/latest/{user_id}?limit=...
 * - GET  /vitals/abnormal/{patient_id}?limit=...
 * - GET  /vitals/stats/{patient_id}
 * - GET  /alerts/{patient_id}?limit=...
 * - GET  /alerts/active/{user_id}
 * - GET  /alerts/critical?user_id=...
 * - GET  /statistics?user_id=...
 * - POST /create-alert
 * - PUT  /alerts/{alert_id}/acknowledge
 * - PUT  /alerts/{alert_id}/resolve
 * - PUT  /alerts/{alert_id}/escalate
 */

const DEFAULT_BASE_URL = "http://127.0.0.1:8000";

function nowIsoLocalSeconds() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function classNames(...items) {
  return items.filter(Boolean).join(" ");
}

function riskColor(riskPercentage) {
  const v = Number(riskPercentage);
  if (!Number.isFinite(v)) return "#64748b";
  if (v <= 25) return "#16a34a";
  if (v <= 40) return "#ca8a04";
  if (v <= 70) return "#ea580c";
  return "#dc2626";
}

function toNumberOrNull(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function httpJson(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  const data = text ? safeJsonParse(text, { raw: text }) : null;

  if (!res.ok) {
    const detail = (data && (data.detail || data.message)) || res.statusText;
    const err = new Error(detail);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

function SectionTitle({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ 
        fontSize: 22, 
        fontWeight: 900,
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
        marginBottom: 6,
      }}>
        {title}
      </div>
      {subtitle ? (
        <div style={{ fontSize: 13, color: "#64748b", marginTop: 4, fontWeight: 600 }}>{subtitle}</div>
      ) : null}
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <label style={{ display: "block", marginBottom: 32 }}>
      <div style={{ 
        fontSize: 13, 
        color: "#1e293b", 
        marginBottom: 8, 
        fontWeight: 700,
        letterSpacing: "0.3px",
      }}>
        {label}
      </div>
      {children}
      {hint ? (
        <div style={{ fontSize: 11, color: "#64748b", marginTop: 6, fontStyle: "italic" }}>{hint}</div>
      ) : null}
    </label>
  );
}

function Input(props) {
  return (
    <input
      {...props}
      style={{
        width: "100%",
        padding: "12px 16px",
        borderRadius: 12,
        border: "2px solid #e2e8f0",
        outline: "none",
        background: "#ffffff",
        fontSize: 14,
        fontWeight: 500,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        ...(props.style || {}),
      }}
      onFocus={(e) => {
        e.target.style.borderColor = "#3b82f6";
        e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 12px rgba(0,0,0,0.08)";
        e.target.style.transform = "translateY(-1px)";
      }}
      onBlur={(e) => {
        e.target.style.borderColor = "#e2e8f0";
        e.target.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
        e.target.style.transform = "translateY(0)";
      }}
    />
  );
}

function Select(props) {
  return (
    <select
      {...props}
      style={{
        width: "100%",
        padding: "12px 16px",
        borderRadius: 12,
        border: "2px solid #e2e8f0",
        outline: "none",
        background: "#ffffff",
        fontSize: 14,
        fontWeight: 500,
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        ...(props.style || {}),
      }}
      onFocus={(e) => {
        e.target.style.borderColor = "#3b82f6";
        e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 12px rgba(0,0,0,0.08)";
      }}
      onBlur={(e) => {
        e.target.style.borderColor = "#e2e8f0";
        e.target.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
      }}
    />
  );
}

function Textarea(props) {
  return (
    <textarea
      {...props}
      style={{
        width: "100%",
        padding: "12px 16px",
        borderRadius: 12,
        border: "2px solid #e2e8f0",
        outline: "none",
        background: "#ffffff",
        minHeight: 96,
        fontSize: 14,
        fontWeight: 500,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
        ...(props.style || {}),
      }}
      onFocus={(e) => {
        e.target.style.borderColor = "#3b82f6";
        e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 12px rgba(0,0,0,0.08)";
      }}
      onBlur={(e) => {
        e.target.style.borderColor = "#e2e8f0";
        e.target.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
      }}
    />
  );
}

function Button({ variant = "primary", ...props }) {
  const palette =
    variant === "primary"
      ? { bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", fg: "#ffffff", bd: "transparent", shadow: "0 4px 15px rgba(102, 126, 234, 0.4)" }
      : variant === "danger"
      ? { bg: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", fg: "#ffffff", bd: "transparent", shadow: "0 4px 15px rgba(245, 87, 108, 0.4)" }
      : variant === "ghost"
      ? { bg: "#ffffff", fg: "#1e293b", bd: "#e2e8f0", shadow: "0 2px 8px rgba(0,0,0,0.08)" }
      : { bg: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)", fg: "#ffffff", bd: "transparent", shadow: "0 4px 15px rgba(79, 172, 254, 0.4)" };

  return (
    <button
      {...props}
      style={{
        padding: "12px 24px",
        borderRadius: 12,
        border: `2px solid ${palette.bd}`,
        background: palette.bg,
        color: palette.fg,
        fontWeight: 700,
        fontSize: 14,
        cursor: props.disabled ? "not-allowed" : "pointer",
        opacity: props.disabled ? 0.6 : 1,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: props.disabled ? "none" : palette.shadow,
        transform: "translateY(0)",
        ...(props.style || {}),
      }}
      onMouseEnter={(e) => {
        if (!props.disabled) {
          e.target.style.transform = "translateY(-2px)";
          e.target.style.boxShadow = variant === "ghost" 
            ? "0 6px 20px rgba(0,0,0,0.15)"
            : palette.shadow.replace("0 4px 15px", "0 8px 25px");
        }
      }}
      onMouseLeave={(e) => {
        if (!props.disabled) {
          e.target.style.transform = "translateY(0)";
          e.target.style.boxShadow = palette.shadow;
        }
      }}
      onMouseDown={(e) => {
        if (!props.disabled) {
          e.target.style.transform = "translateY(0) scale(0.98)";
        }
      }}
      onMouseUp={(e) => {
        if (!props.disabled) {
          e.target.style.transform = "translateY(-2px) scale(1)";
        }
      }}
    />
  );
}

function StatPill({ label, value, tone }) {
  const colors =
    tone === "good"
      ? { bg: "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)", fg: "#065f46", border: "#10b981" }
      : tone === "warn"
      ? { bg: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)", fg: "#92400e", border: "#f59e0b" }
      : tone === "bad"
      ? { bg: "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)", fg: "#991b1b", border: "#ef4444" }
      : { bg: "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)", fg: "#1e293b", border: "#94a3b8" };

  return (
    <div
      style={{
        borderRadius: 999,
        background: colors.bg,
        color: colors.fg,
        padding: "8px 16px",
        fontSize: 13,
        fontWeight: 800,
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        border: `2px solid ${colors.border}`,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        transition: "all 0.3s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.05)";
        e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
      }}
    >
      <span style={{ opacity: 0.85 }}>{label}</span>
      <span style={{ fontSize: 15 }}>{value}</span>
    </div>
  );
}

function VisualDataCard({ title, data, icon = "📊" }) {
  if (!data) {
    return (
      <div style={{
        padding: 20,
        borderRadius: 16,
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        textAlign: "center",
        color: "#64748b",
        fontWeight: 700,
      }}>
        {icon} No data available yet
      </div>
    );
  }

  // If data is an array, show count
  if (Array.isArray(data)) {
    return (
      <div style={{
        padding: 20,
        borderRadius: 16,
        background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
        border: "2px solid rgba(255,255,255,0.5)",
        boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
      }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: "#1e293b", marginBottom: 8 }}>
          {icon} {title}
        </div>
        <div style={{ fontSize: 32, fontWeight: 900, color: "#667eea" }}>
          {data.length} {data.length === 1 ? "item" : "items"}
        </div>
        {data.length > 0 && (
          <div style={{ marginTop: 12, fontSize: 12, color: "#64748b", fontWeight: 600 }}>
            Click "Export JSON" below to see full details
          </div>
        )}
      </div>
    );
  }

  // If data is an object with common stats
  if (typeof data === 'object') {
    const keys = Object.keys(data);
    return (
      <div style={{
        padding: 20,
        borderRadius: 16,
        background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
        border: "2px solid rgba(255,255,255,0.5)",
        boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
      }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: "#1e293b", marginBottom: 12 }}>
          {icon} {title}
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {keys.slice(0, 5).map(key => (
            <div key={key} style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 12px",
              background: "rgba(255,255,255,0.6)",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
            }}>
              <span style={{ color: "#64748b" }}>{String(key).replace(/_/g, ' ').toUpperCase()}</span>
              <span style={{ color: "#1e293b" }}>{String(data[key])}</span>
            </div>
          ))}
          {keys.length > 5 && (
            <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600, textAlign: "center", marginTop: 4 }}>
              ... and {keys.length - 5} more fields
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}

function JsonBlock({ value }) {
  return (
    <pre
      style={{
        margin: 0,
        padding: 12,
        borderRadius: 12,
        border: "1px solid #e2e8f0",
        background: "#0b1220",
        color: "#e2e8f0",
        overflowX: "auto",
        fontSize: 12,
        lineHeight: 1.35,
      }}
    >
      {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
    </pre>
  );
}

function InlineBar({ value, max = 100, color = "#2563eb" }) {
  const v = Math.max(0, Math.min(max, Number(value) || 0));
  const pct = (v / max) * 100;
  return (
    <div
      style={{
        width: "100%",
        height: 10,
        background: "#e2e8f0",
        borderRadius: 999,
        overflow: "hidden",
      }}
    >
      <div style={{ width: `${pct}%`, height: "100%", background: color }} />
    </div>
  );
}

export default function AddVitals() {
  const [tab, setTab] = useState("add");

  const [baseUrl, setBaseUrl] = useState(() => {
    return localStorage.getItem("risk_base_url") || DEFAULT_BASE_URL;
  });

  const [identity, setIdentity] = useState(() => {
    return {
      user_id: localStorage.getItem("risk_user_id") || "user_1",
      patient_id: localStorage.getItem("risk_patient_id") || "P001",
      actor_name: localStorage.getItem("risk_actor_name") || "Dr. Smith",
      actor_role: localStorage.getItem("risk_actor_role") || "doctor",
    };
  });

  const [profile, setProfile] = useState(() => ({
    patient_id: localStorage.getItem("risk_profile_patient_id") || "P001",
    age: Number(localStorage.getItem("risk_profile_age") || 45),
    diabetes: localStorage.getItem("risk_profile_diabetes") === "true",
    hypertension: localStorage.getItem("risk_profile_hypertension") === "true",
    heart_disease: localStorage.getItem("risk_profile_heart_disease") === "true",
    respiratory_disease: localStorage.getItem("risk_profile_respiratory_disease") === "true",
  }));

  const [vitalForm, setVitalForm] = useState(() => ({
    timestamp: nowIsoLocalSeconds(),
    sbp: 120,
    dbp: 80,
    hr: 75,
    spo2: 98,
    sugar: 100,

    temperature: "36.8",
    respiratory_rate: "16",
    weight: "72",
    height: "172",

    source: "manual_entry",
    accuracy: "high",
    confidence_score: "0.95",
    notes: "",
    symptoms_csv: "",
    medication_taken: "",
  }));

  const [vitalsList, setVitalsList] = useState(() => {
    const raw = localStorage.getItem("risk_vitals_list");
    return raw ? safeJsonParse(raw, []) : [];
  });

  const [requestLog, setRequestLog] = useState([]);
  const logRef = useRef(null);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const [riskResult, setRiskResult] = useState(null);
  const [riskFromDbResult, setRiskFromDbResult] = useState(null);

  const [alertsState, setAlertsState] = useState({
    active: null,
    patient: null,
    critical: null,
    stats: null,
  });

  const [manualAlertForm, setManualAlertForm] = useState(() => ({
    alert_type: "blood_pressure_high",
    severity: "high",
    title: "Manual Alert",
    message: "Manual alert created from UI",
    tags_csv: "manual,ui",
    priority: 7,
  }));

  const [ackNote, setAckNote] = useState("Reviewed. Monitoring.");
  const [resolveNote, setResolveNote] = useState("Resolved.");

  const [vitalsView, setVitalsView] = useState({
    patientVitals: null,
    userVitals: null,
    latestVitals: null,
    abnormalVitals: null,
    patientStats: null,
  });

  const [batchJson, setBatchJson] = useState(() => {
    const example = [
      {
        patient: {
          patient_id: "P001",
          age: 72,
          diabetes: true,
          hypertension: true,
          heart_disease: false,
          respiratory_disease: false,
        },
        vitals: [
          {
            timestamp: nowIsoLocalSeconds(),
            sbp: 150,
            dbp: 95,
            hr: 105,
            spo2: 91,
            sugar: 210,
          },
        ],
      },
    ];
    return JSON.stringify(example, null, 2);
  });

  useEffect(() => {
    localStorage.setItem("risk_base_url", baseUrl);
  }, [baseUrl]);

  useEffect(() => {
    localStorage.setItem("risk_user_id", identity.user_id);
    localStorage.setItem("risk_patient_id", identity.patient_id);
    localStorage.setItem("risk_actor_name", identity.actor_name);
    localStorage.setItem("risk_actor_role", identity.actor_role);
  }, [identity]);

  useEffect(() => {
    localStorage.setItem("risk_profile_patient_id", profile.patient_id);
    localStorage.setItem("risk_profile_age", String(profile.age));
    localStorage.setItem("risk_profile_diabetes", String(profile.diabetes));
    localStorage.setItem("risk_profile_hypertension", String(profile.hypertension));
    localStorage.setItem("risk_profile_heart_disease", String(profile.heart_disease));
    localStorage.setItem("risk_profile_respiratory_disease", String(profile.respiratory_disease));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("risk_vitals_list", JSON.stringify(vitalsList));
  }, [vitalsList]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [requestLog]);

  const api = useMemo(() => {
    const base = baseUrl.replace(/\/$/, "");
    return {
      get: async (path) => {
        const url = `${base}${path}`;
        const started = Date.now();
        try {
          const data = await httpJson(url, { method: "GET" });
          setRequestLog((prev) => [
            ...prev,
            { method: "GET", url, ms: Date.now() - started, ok: true, data },
          ]);
          return data;
        } catch (e) {
          setRequestLog((prev) => [
            ...prev,
            {
              method: "GET",
              url,
              ms: Date.now() - started,
              ok: false,
              error: { message: e.message, status: e.status, data: e.data },
            },
          ]);
          throw e;
        }
      },
      post: async (path, body) => {
        const url = `${base}${path}`;
        const started = Date.now();
        try {
          const data = await httpJson(url, { method: "POST", body: JSON.stringify(body) });
          setRequestLog((prev) => [
            ...prev,
            { method: "POST", url, ms: Date.now() - started, ok: true, body, data },
          ]);
          return data;
        } catch (e) {
          setRequestLog((prev) => [
            ...prev,
            {
              method: "POST",
              url,
              ms: Date.now() - started,
              ok: false,
              body,
              error: { message: e.message, status: e.status, data: e.data },
            },
          ]);
          throw e;
        }
      },
      put: async (path, body) => {
        const url = `${base}${path}`;
        const started = Date.now();
        try {
          const data = await httpJson(url, {
            method: "PUT",
            body: body ? JSON.stringify(body) : undefined,
          });
          setRequestLog((prev) => [
            ...prev,
            { method: "PUT", url, ms: Date.now() - started, ok: true, body, data },
          ]);
          return data;
        } catch (e) {
          setRequestLog((prev) => [
            ...prev,
            {
              method: "PUT",
              url,
              ms: Date.now() - started,
              ok: false,
              body,
              error: { message: e.message, status: e.status, data: e.data },
            },
          ]);
          throw e;
        }
      },
    };
  }, [baseUrl]);

  function addVitalToList() {
    const vital = {
      timestamp: vitalForm.timestamp,
      sbp: Number(vitalForm.sbp),
      dbp: Number(vitalForm.dbp),
      hr: Number(vitalForm.hr),
      spo2: Number(vitalForm.spo2),
      sugar: Number(vitalForm.sugar),
    };

    setVitalsList((prev) => [...prev, vital]);
    setToast({ type: "success", message: "Added vitals reading to list." });
  }

  function removeVitalAt(idx) {
    setVitalsList((prev) => prev.filter((_, i) => i !== idx));
  }

  function clearVitalsList() {
    setVitalsList([]);
    setToast({ type: "info", message: "Cleared vitals list." });
  }

  function makeAssessRiskBody() {
    const vitals = vitalsList.length
      ? vitalsList
      : [
          {
            timestamp: vitalForm.timestamp,
            sbp: Number(vitalForm.sbp),
            dbp: Number(vitalForm.dbp),
            hr: Number(vitalForm.hr),
            spo2: Number(vitalForm.spo2),
            sugar: Number(vitalForm.sugar),
          },
        ];

    return {
      patient: {
        patient_id: profile.patient_id,
        age: Number(profile.age),
        diabetes: !!profile.diabetes,
        hypertension: !!profile.hypertension,
        heart_disease: !!profile.heart_disease,
        respiratory_disease: !!profile.respiratory_disease,
      },
      vitals,
    };
  }

  function validateAssessRiskBody(body) {
    if (!body || typeof body !== 'object') return { ok: false, message: 'Invalid request body.' };
    if (!body.patient || !body.patient.patient_id) return { ok: false, message: 'Missing patient identifier. Please select or enter a patient.' };
    if (!Array.isArray(body.vitals) || body.vitals.length === 0) return { ok: false, message: 'Please provide at least one vital reading before assessing risk.' };

    for (let i = 0; i < body.vitals.length; i++) {
      const v = body.vitals[i] || {};
      if (!v.timestamp || isNaN(Date.parse(v.timestamp))) return { ok: false, message: `Invalid timestamp in vitals[${i}]. Use ISO format like 2026-01-10T08:00:00.` };

      const sbp = Number(v.sbp);
      if (!Number.isFinite(sbp)) return { ok: false, message: `Systolic BP must be a number in vitals[${i}].` };
      if (sbp < 50) return { ok: false, message: `Systolic BP too low in vitals[${i}]. Minimum allowed is 50.` };

      const dbp = Number(v.dbp);
      if (!Number.isFinite(dbp)) return { ok: false, message: `Diastolic BP must be a number in vitals[${i}].` };
      if (dbp < 30) return { ok: false, message: `Diastolic BP too low in vitals[${i}]. Minimum allowed is 30.` };

      const spo2 = Number(v.spo2);
      if (!Number.isFinite(spo2) || spo2 < 0 || spo2 > 100) return { ok: false, message: `SpO2 must be a number between 0 and 100 in vitals[${i}].` };
    }

    return { ok: true };
  }

  async function runAssessRisk({ createAlert }) {
    setBusy(true);
    try {
      const body = makeAssessRiskBody();
      const vcheck = validateAssessRiskBody(body);
      if (!vcheck.ok) {
        setToast({ type: 'error', message: vcheck.message });
        setBusy(false);
        return;
      }
      const data = await api.post(`/assess-risk?create_alert=${createAlert ? "true" : "false"}`, body);
      setRiskResult(data);
      setToast({
        type: "success",
        message: createAlert ? "Risk assessed (auto-alert enabled)." : "Risk assessed.",
      });
    } catch (e) {
      // Log and show detailed error information when available (validation errors from backend)
      console.error('AssessRisk error:', e);
      const details = e.data || (e.data && e.data.detail) || e.message;
      const userMessage = typeof details === 'string' ? details : JSON.stringify(details || { message: e.message });
      setToast({ type: "error", message: userMessage.slice(0, 200) });
      // Keep full error in request log for inspection
      setRequestLog((prev) => [
        ...prev,
        { method: 'POST', url: `${baseUrl}/assess-risk`, ok: false, ms: 0, body, error: e }
      ]);
    } finally {
      setBusy(false);
    }
  }

  async function runAssessAndAlert() {
    setBusy(true);
    try {
      const body = makeAssessRiskBody();
      const vcheck = validateAssessRiskBody(body);
      if (!vcheck.ok) {
        setToast({ type: 'error', message: vcheck.message });
        setBusy(false);
        return;
      }
      const data = await api.post(`/assess-and-alert?user_id=${encodeURIComponent(identity.user_id)}`, body);
      setRiskResult(data);
      setToast({ type: "success", message: "Assessed and created alert if needed." });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Assess-and-alert failed" });
    } finally {
      setBusy(false);
    }
  }

  async function saveLatestVitalsToDb() {
    setBusy(true);
    try {
      const timestamp = vitalForm.timestamp;
      const symptoms = (vitalForm.symptoms_csv || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const body = {
        user_id: identity.user_id,
        patient_id: identity.patient_id || profile.patient_id,
        recorded_at: timestamp,
        sbp: Number(vitalForm.sbp),
        dbp: Number(vitalForm.dbp),
        hr: Number(vitalForm.hr),
        spo2: Number(vitalForm.spo2),
        sugar: Number(vitalForm.sugar),

        temperature: toNumberOrNull(vitalForm.temperature),
        respiratory_rate: toNumberOrNull(vitalForm.respiratory_rate),
        weight: toNumberOrNull(vitalForm.weight),
        height: toNumberOrNull(vitalForm.height),

        source: vitalForm.source,
        accuracy: vitalForm.accuracy,
        confidence_score: toNumberOrNull(vitalForm.confidence_score) ?? 0.95,
        notes: vitalForm.notes || undefined,
        symptoms,
        medication_taken:
          vitalForm.medication_taken === "" ? null : vitalForm.medication_taken === "true",
      };

      const data = await api.post(`/vitals/create`, body);
      setToast({ type: "success", message: `Saved vitals to DB (vitals_id: ${data.vitals_id}).` });
      
      // Trigger risk assessment and caregiver notifications
      console.log('🔍 Triggering risk assessment and notifications...');
      const riskNotificationResult = await triggerRiskAssessmentNotifications(
        identity.user_id,
        {
          systolic: Number(vitalForm.sbp),
          diastolic: Number(vitalForm.dbp),
          heartRate: Number(vitalForm.hr),
          oxygenSaturation: Number(vitalForm.spo2),
          bloodSugar: Number(vitalForm.sugar)
        },
        {
          age: profile.age || 0,
          conditions: profile.medical_conditions || []
        }
      );
      
      if (riskNotificationResult.notifications_triggered) {
        console.log(`✅ ${riskNotificationResult.caregivers_notified} caregiver(s) notified`);
        setToast({ 
          type: "info", 
          message: `Risk: ${riskNotificationResult.risk_assessment.risk_percentage}% - ${riskNotificationResult.caregivers_notified} caregiver(s) notified` 
        });
      } else if (riskNotificationResult.risk_assessment) {
        console.log(`✅ Risk assessment: ${riskNotificationResult.risk_assessment.risk_percentage}% (${riskNotificationResult.risk_assessment.risk_level})`);
      }
      
    } catch (e) {
      setToast({ type: "error", message: e.message || "Saving vitals failed" });
    } finally {
      setBusy(false);
    }
  }

  async function refreshAlerts() {
    setBusy(true);
    try {
      const [active, patient, critical, stats] = await Promise.all([
        api.get(`/alerts/active/${encodeURIComponent(identity.user_id)}`),
        api.get(`/alerts/${encodeURIComponent(identity.patient_id)}?limit=50`),
        api.get(`/alerts/critical?user_id=${encodeURIComponent(identity.user_id)}`),
        api.get(`/statistics?user_id=${encodeURIComponent(identity.user_id)}`),
      ]);

      setAlertsState({ active, patient, critical, stats });
      setToast({ type: "success", message: "Alerts refreshed." });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Refreshing alerts failed" });
    } finally {
      setBusy(false);
    }
  }

  async function acknowledgeAlert(alert_id) {
    setBusy(true);
    try {
      await api.put(`/alerts/${encodeURIComponent(alert_id)}/acknowledge`, {
        acknowledged_by: {
          user_id: identity.user_id,
          name: identity.actor_name,
          role: identity.actor_role,
        },
        note: ackNote,
      });
      await refreshAlerts();
      setToast({ type: "success", message: `Acknowledged ${alert_id}` });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Acknowledge failed" });
    } finally {
      setBusy(false);
    }
  }

  async function resolveAlert(alert_id) {
    setBusy(true);
    try {
      await api.put(`/alerts/${encodeURIComponent(alert_id)}/resolve`, {
        resolved_by: {
          user_id: identity.user_id,
          name: identity.actor_name,
          role: identity.actor_role,
        },
        note: resolveNote,
      });
      await refreshAlerts();
      setToast({ type: "success", message: `Resolved ${alert_id}` });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Resolve failed" });
    } finally {
      setBusy(false);
    }
  }

  async function escalateAlert(alert_id) {
    setBusy(true);
    try {
      await api.put(`/alerts/${encodeURIComponent(alert_id)}/escalate`);
      await refreshAlerts();
      setToast({ type: "success", message: `Escalated ${alert_id}` });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Escalate failed" });
    } finally {
      setBusy(false);
    }
  }

  async function createManualAlert() {
    setBusy(true);
    try {
      const tags = (manualAlertForm.tags_csv || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const body = {
        user_id: identity.user_id,
        patient_id: identity.patient_id,
        alert_type: manualAlertForm.alert_type,
        severity: manualAlertForm.severity,
        title: manualAlertForm.title,
        message: manualAlertForm.message,
        tags,
        priority: Number(manualAlertForm.priority) || 5,
        vitals_data: {
          heart_rate: Number(vitalForm.hr),
          systolic_pressure: Number(vitalForm.sbp),
          diastolic_pressure: Number(vitalForm.dbp),
          blood_sugar: Number(vitalForm.sugar),
          oxygen_saturation: Number(vitalForm.spo2),
          temperature: toNumberOrNull(vitalForm.temperature),
          recorded_at: vitalForm.timestamp,
        },
        source: "manual_entry",
      };

      await api.post(`/create-alert`, body);
      await refreshAlerts();
      setToast({ type: "success", message: "Manual alert created." });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Create alert failed" });
    } finally {
      setBusy(false);
    }
  }

  async function refreshVitalsViews() {
    setBusy(true);
    try {
      const [patientVitals, userVitals, latestVitals, abnormalVitals, patientStats] =
        await Promise.all([
          api.get(`/vitals/patient/${encodeURIComponent(identity.patient_id)}?limit=20`),
          api.get(`/vitals/user/${encodeURIComponent(identity.user_id)}?limit=20`),
          api.get(`/vitals/latest/${encodeURIComponent(identity.user_id)}?limit=5`),
          api.get(`/vitals/abnormal/${encodeURIComponent(identity.patient_id)}?limit=20`),
          api.get(`/vitals/stats/${encodeURIComponent(identity.patient_id)}`),
        ]);

      setVitalsView({
        patientVitals,
        userVitals,
        latestVitals,
        abnormalVitals,
        patientStats,
      });
      setToast({ type: "success", message: "Vitals refreshed." });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Refreshing vitals failed" });
    } finally {
      setBusy(false);
    }
  }

  async function assessRiskFromDb() {
    setBusy(true);
    try {
      const data = await api.post(
        `/assess-risk-from-db?user_id=${encodeURIComponent(identity.user_id)}&patient_id=${encodeURIComponent(
          identity.patient_id
        )}&limit=10`,
        {}
      );
      setRiskFromDbResult(data);
      setToast({ type: "success", message: "Assessed risk from DB vitals." });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Assess from DB failed" });
    } finally {
      setBusy(false);
    }
  }

  async function runBatchAssess() {
    setBusy(true);
    try {
      const payload = safeJsonParse(batchJson, null);
      if (!payload || !Array.isArray(payload)) {
        throw new Error("Batch JSON must be an array of {patient, vitals} objects.");
      }
      const data = await api.post(`/batch-assess-risk`, payload);
      setRiskResult(data);
      setToast({ type: "success", message: `Batch assessed (${data.count || payload.length}).` });
    } catch (e) {
      setToast({ type: "error", message: e.message || "Batch assess failed" });
    } finally {
      setBusy(false);
    }
  }

  const tabs = [
    { key: "add", label: "📊 Record Vitals" },
    { key: "risk", label: "🎯 Health Risk" },
    { key: "alerts", label: "🚨 Notifications" },
    { key: "stats", label: "📈 Patient History" },
    { key: "batch", label: "👥 Multiple Patients" },
    { key: "logs", label: "📋 Activity Log" },
  ];

  const latestRisk = useMemo(() => {
    if (!riskResult) return null;
    if (riskResult.data) return riskResult.data;
    if (riskResult.assessment) return riskResult.assessment;
    if (riskResult.risk_assessment) return riskResult.risk_assessment;
    return null;
  }, [riskResult]);

  const riskPills = useMemo(() => {
    if (!latestRisk) return [];
    const pct = latestRisk.risk_percentage ?? latestRisk.riskPercentage ?? latestRisk.total_risk_percentage;
    const lvl = latestRisk.risk_level ?? latestRisk.riskLevel ?? latestRisk.risk_level;
    const act = latestRisk.recommended_action ?? latestRisk.recommendedAction ?? latestRisk.action_recommended;

    return [
      { label: "Risk", value: pct ?? "-", tone: Number(pct) > 70 ? "bad" : Number(pct) > 40 ? "warn" : "good" },
      { label: "Level", value: lvl ?? "-", tone: lvl === "CRITICAL" ? "bad" : lvl === "HIGH" ? "warn" : "good" },
      { label: "Action", value: act ?? "-", tone: "neutral" },
    ];
  }, [latestRisk]);

  return (
    <div
      style={{
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, 'Apple Color Emoji', 'Segoe UI Emoji'",
        padding: 18,
        color: "#0f172a",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Animated background circles */}
      <div style={{
        position: "absolute",
        width: "500px",
        height: "500px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.1)",
        top: "-200px",
        left: "-200px",
        animation: "float 20s ease-in-out infinite",
      }} />
      <div style={{
        position: "absolute",
        width: "400px",
        height: "400px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.08)",
        bottom: "-150px",
        right: "-150px",
        animation: "float 15s ease-in-out infinite reverse",
      }} />
      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(10px, -10px) rotate(5deg); }
          50% { transform: translate(-5px, 5px) rotate(-5deg); }
          75% { transform: translate(15px, 10px) rotate(3deg); }
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
      `}</style>
      
      <div
        style={{
          maxWidth: 1600,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: 16,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            border: "none",
            borderRadius: 24,
            padding: 24,
            background: "rgba(255,255,255,0.95)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div style={{ 
                fontSize: 28, 
                fontWeight: 900, 
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                marginBottom: 4,
              }}>
                🏥 Patient Health Monitor
              </div>
              <div style={{ fontSize: 14, color: "#64748b", marginTop: 6, fontWeight: 600 }}>
                ⚡ Track patient vital signs and get instant health risk alerts
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <StatPill label="Backend" value={baseUrl} />
              <Button
                variant="ghost"
                onClick={() => {
                  setRequestLog([]);
                  setToast({ type: "info", message: "Cleared API log." });
                }}
              >
                Clear Log
              </Button>
            </div>
          </div>

          <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "2fr 2fr 1fr", gap: 12 }}>
            <Field label="API Base URL">
              <Input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder={DEFAULT_BASE_URL} />
            </Field>

            <Field label="User / Patient / Actor">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 }}>
                <Input
                  value={identity.user_id}
                  onChange={(e) => setIdentity((p) => ({ ...p, user_id: e.target.value }))}
                  placeholder="user_1"
                />
                <Input
                  value={identity.patient_id}
                  onChange={(e) => setIdentity((p) => ({ ...p, patient_id: e.target.value }))}
                  placeholder="P001 or ObjectId"
                />
                <Input
                  value={identity.actor_name}
                  onChange={(e) => setIdentity((p) => ({ ...p, actor_name: e.target.value }))}
                  placeholder="Dr. Smith"
                />
                <Select
                  value={identity.actor_role}
                  onChange={(e) => setIdentity((p) => ({ ...p, actor_role: e.target.value }))}
                >
                  <option value="doctor">doctor</option>
                  <option value="nurse">nurse</option>
                  <option value="caregiver">caregiver</option>
                  <option value="system">system</option>
                </Select>
              </div>
            </Field>

            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "flex-end", gap: 10 }}>
              <Button variant="ghost" disabled={busy} onClick={() => api.get(`/health`).then(() => setToast({ type: "success", message: "Health OK" })).catch((e) => setToast({ type: "error", message: e.message }))}>
                Health
              </Button>
              <Button
                variant="primary"
                disabled={busy}
                onClick={() => {
                  if (tab === "alerts") return refreshAlerts();
                  if (tab === "stats") return refreshVitalsViews();
                  setToast({ type: "info", message: "Open Alerts or Stats tab to refresh." });
                }}
              >
                Refresh
              </Button>
            </div>
          </div>

          <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                style={{
                  borderRadius: 16,
                  border: "none",
                  background: tab === t.key 
                    ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" 
                    : "rgba(255,255,255,0.8)",
                  color: tab === t.key ? "#ffffff" : "#334155",
                  padding: "12px 20px",
                  fontWeight: 800,
                  fontSize: 14,
                  cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  boxShadow: tab === t.key 
                    ? "0 8px 20px rgba(102, 126, 234, 0.4)" 
                    : "0 2px 8px rgba(0,0,0,0.08)",
                  transform: tab === t.key ? "translateY(-2px)" : "translateY(0)",
                }}
                onMouseEnter={(e) => {
                  if (tab !== t.key) {
                    e.target.style.background = "rgba(255,255,255,1)";
                    e.target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.12)";
                    e.target.style.transform = "translateY(-1px)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (tab !== t.key) {
                    e.target.style.background = "rgba(255,255,255,0.8)";
                    e.target.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
                    e.target.style.transform = "translateY(0)";
                  }
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {toast ? (
          <div
            style={{
              borderRadius: 16,
              padding: 16,
              border: "none",
              background:
                toast.type === "success"
                  ? "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)"
                  : toast.type === "error"
                  ? "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)"
                  : "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
              color: "#1e293b",
              fontWeight: 800,
              fontSize: 15,
              boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
              animation: "slideIn 0.3s ease-out",
            }}
          >
            <style>{`
              @keyframes slideIn {
                from {
                  transform: translateY(-20px);
                  opacity: 0;
                }
                to {
                  transform: translateY(0);
                  opacity: 1;
                }
              }
            `}</style>
            {toast.type === "success" ? "✅ " : toast.type === "error" ? "❌ " : "ℹ️ "}
            {toast.message}
          </div>
        ) : null}

        {tab === "add" ? (
          <div
            style={{
              border: "none",
              borderRadius: 24,
              padding: 24,
              background: "rgba(255,255,255,0.95)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5)",
              backdropFilter: "blur(20px)",
            }}
          >
            <SectionTitle
              title="📊 Record Patient Vital Signs"
              subtitle="Enter patient measurements like blood pressure, heart rate, and blood sugar to track their health"
            />

            <div style={{ 
              padding: 16, 
              background: "linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%)", 
              borderRadius: 12, 
              marginBottom: 16,
              border: "2px solid #93c5fd"
            }}>
              <div style={{ fontWeight: 900, marginBottom: 8, color: "#1e3a8a", fontSize: 14 }}>
                ℹ️ Required Measurements (All fields marked "Required" must be filled)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 12, fontWeight: 700, color: "#1e40af" }}>
                <div>✓ Blood Pressure: 50-250 / 30-150</div>
                <div>✓ Heart Rate: 30-200 bpm</div>
                <div>✓ Oxygen Level: 70-100%</div>
                <div>✓ Blood Sugar: 50-500 mg/dL</div>
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: "#64748b", fontWeight: 600 }}>
                💡 Values outside these ranges will be rejected. Red borders indicate invalid values.
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
                <Field label="📅 Date & Time of Measurement">
                  <Input
                    value={vitalForm.timestamp}
                    onChange={(e) => setVitalForm((p) => ({ ...p, timestamp: e.target.value }))}
                  />
                </Field>

                <Field label="📍 Where was this measured?">
                  <Select
                    value={vitalForm.source}
                    onChange={(e) => setVitalForm((p) => ({ ...p, source: e.target.value }))}
                  >
                    <option value="manual_entry">manual_entry</option>
                    <option value="fitbit">fitbit</option>
                    <option value="home_device">home_device</option>
                    <option value="hospital_device">hospital_device</option>
                    <option value="smartwatch">smartwatch</option>
                    <option value="system">system</option>
                  </Select>
                </Field>

                <Field label="💉 Blood Pressure - Upper Number" hint="Required: 50-250">
                  <Input
                    type="number"
                    min="50"
                    max="250"
                    value={vitalForm.sbp}
                    onChange={(e) => setVitalForm((p) => ({ ...p, sbp: e.target.value }))}
                    placeholder="Normal: 90-120"
                    style={{
                      borderColor: vitalForm.sbp && (Number(vitalForm.sbp) < 50 || Number(vitalForm.sbp) > 250) ? '#ef4444' : undefined
                    }}
                  />
                </Field>
                <Field label="💉 Blood Pressure - Lower Number" hint="Required: 30-150">
                  <Input
                    type="number"
                    min="30"
                    max="150"
                    value={vitalForm.dbp}
                    onChange={(e) => setVitalForm((p) => ({ ...p, dbp: e.target.value }))}
                    placeholder="Normal: 60-80"
                    style={{
                      borderColor: vitalForm.dbp && (Number(vitalForm.dbp) < 30 || Number(vitalForm.dbp) > 150) ? '#ef4444' : undefined
                    }}
                  />
                </Field>

                <Field label="❤️ Heart Rate - Beats per Minute" hint="Required: 30-200">
                  <Input
                    type="number"
                    min="30"
                    max="200"
                    value={vitalForm.hr}
                    onChange={(e) => setVitalForm((p) => ({ ...p, hr: e.target.value }))}
                    placeholder="Normal: 60-100"
                    style={{
                      borderColor: vitalForm.hr && (Number(vitalForm.hr) < 30 || Number(vitalForm.hr) > 200) ? '#ef4444' : undefined
                    }}
                  />
                </Field>
                <Field label="🫁 Oxygen Level in Blood (%)" hint="Required: 70-100">
                  <Input
                    type="number"
                    min="70"
                    max="100"
                    value={vitalForm.spo2}
                    onChange={(e) => setVitalForm((p) => ({ ...p, spo2: e.target.value }))}
                    placeholder="Normal: 95-100"
                    style={{
                      borderColor: vitalForm.spo2 && (Number(vitalForm.spo2) < 70 || Number(vitalForm.spo2) > 100) ? '#ef4444' : undefined
                    }}
                  />
                </Field>

                <Field label="🩸 Blood Sugar Level (mg/dL)" hint="Required: 50-500">
                  <Input
                    type="number"
                    min="50"
                    max="500"
                    value={vitalForm.sugar}
                    onChange={(e) => setVitalForm((p) => ({ ...p, sugar: e.target.value }))}
                    placeholder="Normal: 70-140"
                    style={{
                      borderColor: vitalForm.sugar && (Number(vitalForm.sugar) < 50 || Number(vitalForm.sugar) > 500) ? '#ef4444' : undefined
                    }}
                  />
                </Field>

                <Field label="Temperature (°C)" hint="Optional">
                  <Input
                    value={vitalForm.temperature}
                    onChange={(e) => setVitalForm((p) => ({ ...p, temperature: e.target.value }))}
                  />
                </Field>

                <Field label="Respiratory Rate" hint="Optional">
                  <Input
                    value={vitalForm.respiratory_rate}
                    onChange={(e) => setVitalForm((p) => ({ ...p, respiratory_rate: e.target.value }))}
                  />
                </Field>

                <Field label="Weight (kg)" hint="Optional">
                  <Input
                    value={vitalForm.weight}
                    onChange={(e) => setVitalForm((p) => ({ ...p, weight: e.target.value }))}
                  />
                </Field>

                <Field label="Height (cm)" hint="Optional">
                  <Input
                    value={vitalForm.height}
                    onChange={(e) => setVitalForm((p) => ({ ...p, height: e.target.value }))}
                  />
                </Field>

                <Field label="Accuracy">
                  <Select
                    value={vitalForm.accuracy}
                    onChange={(e) => setVitalForm((p) => ({ ...p, accuracy: e.target.value }))}
                  >
                    <option value="high">high</option>
                    <option value="medium">medium</option>
                    <option value="low">low</option>
                    <option value="estimated">estimated</option>
                  </Select>
                </Field>

                <Field label="Confidence (0-1)">
                  <Input
                    value={vitalForm.confidence_score}
                    onChange={(e) => setVitalForm((p) => ({ ...p, confidence_score: e.target.value }))}
                  />
                </Field>
              </div>

              <div style={{ display: "grid", gridTemplateRows: "auto auto 1fr", gap: 40 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
                  <Field label="👤 Patient Information">
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
                      <Input
                        value={profile.patient_id}
                        onChange={(e) => setProfile((p) => ({ ...p, patient_id: e.target.value }))}
                        placeholder="Patient ID (e.g., P001)"
                      />
                      <Input
                        type="number"
                        value={profile.age}
                        onChange={(e) => setProfile((p) => ({ ...p, age: Number(e.target.value) }))}
                        placeholder="Patient Age"
                      />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, marginTop: 30 }}>
                      {[
                        ["diabetes", "🍬 Has Diabetes (High Blood Sugar)"],
                        ["hypertension", "💊 Has High Blood Pressure"],
                        ["heart_disease", "❤️ Has Heart Problems"],
                        ["respiratory_disease", "🫁 Has Breathing/Lung Issues"],
                      ].map(([key, label]) => (
                        <label key={key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <input
                            type="checkbox"
                            checked={!!profile[key]}
                            onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.checked }))}
                          />
                          <span style={{ fontWeight: 700, fontSize: 13 }}>{label}</span>
                        </label>
                      ))}
                    </div>
                  </Field>

                  <Field label="Medication Taken?" hint="Optional">
                    <Select
                      value={vitalForm.medication_taken}
                      onChange={(e) => setVitalForm((p) => ({ ...p, medication_taken: e.target.value }))}
                    >
                      <option value="">unknown</option>
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </Select>
                  </Field>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
                  <Field label="Symptoms (comma-separated)">
                    <Input
                      value={vitalForm.symptoms_csv}
                      onChange={(e) => setVitalForm((p) => ({ ...p, symptoms_csv: e.target.value }))}
                      placeholder="fatigue, headache"
                    />
                  </Field>
                  <Field label="Notes">
                    <Input
                      value={vitalForm.notes}
                      onChange={(e) => setVitalForm((p) => ({ ...p, notes: e.target.value }))}
                      placeholder="Optional"
                    />
                  </Field>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 30, alignContent: "start" }}>
                  <div style={{ display: "flex", gap: 30, flexWrap: "wrap" }}>
                    <Button disabled={busy} onClick={addVitalToList}>
                      ➕ Add to My List
                    </Button>
                    <Button disabled={busy} variant="ghost" onClick={clearVitalsList}>
                      🗑️ Clear All
                    </Button>
                    <Button disabled={busy} variant="primary" onClick={saveLatestVitalsToDb}>
                      💾 Save to Records
                    </Button>
                    <Button disabled={busy} variant="ghost" onClick={() => setVitalForm((p) => ({ ...p, timestamp: nowIsoLocalSeconds() }))}>
                      Now()
                    </Button>
                  </div>

                  <div style={{ border: "1px solid #e2e8f0", borderRadius: 14, padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ fontWeight: 900 }}>Vitals List ({vitalsList.length})</div>
                      <Button
                        variant="ghost"
                        onClick={() => downloadJson("vitals_list.json", vitalsList)}
                        disabled={!vitalsList.length}
                      >
                        Export JSON
                      </Button>
                    </div>
                    <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
                      {vitalsList.length ? (
                        vitalsList
                          .slice()
                          .reverse()
                          .map((v, idxRev) => {
                            const idx = vitalsList.length - 1 - idxRev;
                            return (
                              <div
                                key={idx}
                                style={{
                                  padding: 10,
                                  borderRadius: 12,
                                  border: "1px solid #e2e8f0",
                                  display: "grid",
                                  gridTemplateColumns: "2fr 3fr auto",
                                  gap: 10,
                                  alignItems: "center",
                                }}
                              >
                                <div style={{ fontWeight: 800, fontSize: 12, color: "#334155" }}>{v.timestamp}</div>
                                <div style={{ fontSize: 12, color: "#0f172a" }}>
                                  BP {v.sbp}/{v.dbp} • HR {v.hr} • SpO2 {v.spo2} • Sugar {v.sugar}
                                </div>
                                <Button variant="danger" onClick={() => removeVitalAt(idx)}>
                                  Remove
                                </Button>
                              </div>
                            );
                          })
                      ) : (
                        <div style={{ color: "#64748b", fontWeight: 700 }}>No readings yet.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button disabled={busy} variant="primary" onClick={() => runAssessRisk({ createAlert: false })}>
                🔍 Check Health Risk
              </Button>
              <Button disabled={busy} onClick={() => runAssessRisk({ createAlert: true })}>
                ⚡ Check Risk & Create Alert
              </Button>
              <Button disabled={busy} variant="ghost" onClick={runAssessAndAlert}>
                🚨 Quick Health Check
              </Button>
            </div>
          </div>
        ) : null}

        {tab === "risk" ? (
          <div
            style={{
              border: "none",
              borderRadius: 24,
              padding: 24,
              background: "rgba(255,255,255,0.95)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5)",
              backdropFilter: "blur(20px)",
            }}
          >
            <SectionTitle
              title="🎯 Health Risk Assessment"
              subtitle="Get instant analysis of patient's health condition based on their vital signs"
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Button disabled={busy} variant="primary" onClick={() => runAssessRisk({ createAlert: false })}>
                    Assess (No Alert)
                  </Button>
                  <Button disabled={busy} onClick={() => runAssessRisk({ createAlert: true })}>
                    Assess (Auto-Alert)
                  </Button>
                  <Button disabled={busy} variant="ghost" onClick={runAssessAndAlert}>
                    Assess-and-Alert
                  </Button>
                  <Button disabled={busy} variant="ghost" onClick={assessRiskFromDb}>
                    Assess From DB
                  </Button>
                </div>

                {latestRisk ? (
                  <div style={{ border: "none", borderRadius: 20, padding: 20, background: "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)", boxShadow: "0 8px 24px rgba(0,0,0,0.15)" }}>
                    <div style={{ fontSize: 18, fontWeight: 900, color: "#1e293b", marginBottom: 16, textAlign: "center" }}>
                      📋 Health Assessment Results
                    </div>
                    
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginBottom: 16 }}>
                      {riskPills.map((p) => (
                        <StatPill key={p.label} label={p.label} value={p.value} tone={p.tone} />
                      ))}
                    </div>

                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#1e293b", marginBottom: 8 }}>
                        📊 Risk Level Indicator:
                      </div>
                      <InlineBar
                        value={
                          latestRisk.risk_percentage ?? latestRisk.riskPercentage ?? latestRisk.total_risk_percentage
                        }
                        max={100}
                        color={riskColor(
                          latestRisk.risk_percentage ??
                            latestRisk.riskPercentage ??
                            latestRisk.total_risk_percentage
                        )}
                      />
                      <div style={{ marginTop: 8, fontSize: 12, color: "#64748b", fontWeight: 700, textAlign: "center" }}>
                        {Number(latestRisk.risk_percentage ?? latestRisk.riskPercentage ?? latestRisk.total_risk_percentage) <= 25 
                          ? "✅ Low Risk - Patient vitals are within normal range"
                          : Number(latestRisk.risk_percentage ?? latestRisk.riskPercentage ?? latestRisk.total_risk_percentage) <= 50
                          ? "⚠️ Moderate Risk - Monitor patient closely"
                          : "🚨 High Risk - Immediate attention may be needed"}
                      </div>
                    </div>

                    {latestRisk.timestamp ? (
                      <div style={{ marginTop: 14, fontSize: 12, color: "#64748b", fontWeight: 700, textAlign: "center", padding: "8px", background: "rgba(255,255,255,0.6)", borderRadius: 8 }}>
                        ⏰ Checked at: {new Date(latestRisk.timestamp).toLocaleString()}
                      </div>
                    ) : null}

                    {latestRisk.reasons && Array.isArray(latestRisk.reasons) && latestRisk.reasons.length ? (
                      <div style={{ marginTop: 14 }}>
                        <div style={{ fontWeight: 900, marginBottom: 10, fontSize: 15, color: "#1e293b" }}>
                          💡 Health Concerns Detected:
                        </div>
                        <div style={{ display: "grid", gap: 8 }}>
                          {latestRisk.reasons.map((r, i) => (
                            <div
                              key={i}
                              style={{
                                padding: "12px 16px",
                                borderRadius: 12,
                                background: "rgba(255,255,255,0.8)",
                                fontWeight: 700,
                                fontSize: 13,
                                color: "#1e293b",
                                border: "2px solid rgba(255,255,255,0.5)",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                              }}
                            >
                              • {r}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {latestRisk.alert_created ? (
                      <div style={{ marginTop: 14, padding: "12px", background: "rgba(255,255,255,0.8)", borderRadius: 12, textAlign: "center" }}>
                        <StatPill
                          label="🔔 Notification Created"
                          value={latestRisk.alert_severity === "critical" ? "Critical Alert" : "Alert Sent"}
                          tone={latestRisk.alert_severity === "critical" ? "bad" : "warn"}
                        />
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div style={{ color: "#64748b", fontWeight: 800, textAlign: "center", padding: "40px 20px", background: "rgba(255,255,255,0.8)", borderRadius: 16 }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>🏥</div>
                    <div style={{ fontSize: 16, fontWeight: 900, marginBottom: 8 }}>Ready to Check Health Risk</div>
                    <div style={{ fontSize: 13 }}>Click one of the buttons above to analyze patient vitals</div>
                  </div>
                )}

                {riskFromDbResult ? (
                  <div>
                    <div style={{ fontWeight: 900, marginBottom: 12, fontSize: 15, color: "#1e293b" }}>
                      📂 Analysis from Saved Records
                    </div>
                    <VisualDataCard 
                      title="Database Analysis Results" 
                      data={riskFromDbResult} 
                      icon="💾"
                    />
                  </div>
                ) : null}
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                <div style={{
                  padding: 20,
                  borderRadius: 16,
                  background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                  border: "2px solid rgba(255,255,255,0.5)",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
                }}>
                  <div style={{ fontWeight: 900, marginBottom: 12, fontSize: 15, color: "#1e293b" }}>
                    📋 Current Patient Data Being Checked
                  </div>
                  <div style={{ 
                    padding: 16, 
                    background: "rgba(255,255,255,0.8)", 
                    borderRadius: 12,
                    fontSize: 13,
                    fontWeight: 700,
                  }}>
                    <div style={{ marginBottom: 8, color: "#64748b" }}>Patient ID:</div>
                    <div style={{ fontSize: 16, color: "#1e293b", marginBottom: 12 }}>{makeAssessRiskBody().patient.patient_id}</div>
                    
                    <div style={{ marginBottom: 8, color: "#64748b" }}>Age & Medical History:</div>
                    <div style={{ color: "#1e293b" }}>
                      {makeAssessRiskBody().patient.age} years old
                      {makeAssessRiskBody().patient.diabetes ? " • Has Diabetes" : ""}
                      {makeAssessRiskBody().patient.hypertension ? " • Has High BP" : ""}
                    </div>
                  </div>
                </div>
                
                <div style={{
                  padding: 20,
                  borderRadius: 16,
                  background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
                  border: "2px solid rgba(255,255,255,0.5)",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
                }}>
                  <div style={{ fontWeight: 900, marginBottom: 12, fontSize: 15, color: "#1e293b" }}>
                    ℹ️ Technical Details (For Experts)
                  </div>
                  <details>
                    <summary style={{ cursor: "pointer", fontWeight: 800, color: "#667eea", marginBottom: 8 }}>
                      View Raw Response Data
                    </summary>
                    <JsonBlock value={riskResult || { note: "No response yet" }} />
                  </details>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "alerts" ? (
          <div
            style={{
              border: "none",
              borderRadius: 24,
              padding: 24,
              background: "rgba(255,255,255,0.95)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5)",
              backdropFilter: "blur(20px)",
            }}
          >
            <SectionTitle
              title="🚨 Patient Notifications"
              subtitle="View and respond to important health alerts that need your attention"
            />

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button disabled={busy} variant="primary" onClick={refreshAlerts}>
                🔄 Refresh Notifications
              </Button>
              <Button
                disabled={busy}
                variant="ghost"
                onClick={() => downloadJson("alerts_snapshot.json", alertsState)}
              >
                💾 Save Report
              </Button>
            </div>

            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ border: "none", borderRadius: 20, padding: 20, background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)", boxShadow: "0 8px 20px rgba(0,0,0,0.15)" }}>
                <div style={{ fontWeight: 900, marginBottom: 12, fontSize: 16, color: "#1e293b" }}>
                  ➕ Create New Alert
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <Field label="Type">
                    <Select
                      value={manualAlertForm.alert_type}
                      onChange={(e) => setManualAlertForm((p) => ({ ...p, alert_type: e.target.value }))}
                    >
                      <option value="vital_abnormal">vital_abnormal</option>
                      <option value="heart_rate_high">heart_rate_high</option>
                      <option value="heart_rate_low">heart_rate_low</option>
                      <option value="blood_pressure_high">blood_pressure_high</option>
                      <option value="blood_pressure_low">blood_pressure_low</option>
                      <option value="blood_sugar_high">blood_sugar_high</option>
                      <option value="blood_sugar_low">blood_sugar_low</option>
                      <option value="temperature_high">temperature_high</option>
                      <option value="vitals_not_recorded">vitals_not_recorded</option>
                      <option value="system_notification">system_notification</option>
                      <option value="caregiver_request">caregiver_request</option>
                      <option value="appointment_reminder">appointment_reminder</option>
                    </Select>
                  </Field>

                  <Field label="Severity">
                    <Select
                      value={manualAlertForm.severity}
                      onChange={(e) => setManualAlertForm((p) => ({ ...p, severity: e.target.value }))}
                    >
                      <option value="low">low</option>
                      <option value="medium">medium</option>
                      <option value="high">high</option>
                      <option value="critical">critical</option>
                    </Select>
                  </Field>

                  <Field label="Title">
                    <Input
                      value={manualAlertForm.title}
                      onChange={(e) => setManualAlertForm((p) => ({ ...p, title: e.target.value }))}
                    />
                  </Field>

                  <Field label="Priority (1-10)">
                    <Input
                      type="number"
                      value={manualAlertForm.priority}
                      onChange={(e) => setManualAlertForm((p) => ({ ...p, priority: e.target.value }))}
                    />
                  </Field>
                </div>

                <div style={{ marginTop: 10 }}>
                  <Field label="Message">
                    <Textarea
                      value={manualAlertForm.message}
                      onChange={(e) => setManualAlertForm((p) => ({ ...p, message: e.target.value }))}
                    />
                  </Field>
                </div>

                <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <Field label="Tags (comma-separated)">
                    <Input
                      value={manualAlertForm.tags_csv}
                      onChange={(e) => setManualAlertForm((p) => ({ ...p, tags_csv: e.target.value }))}
                    />
                  </Field>
                  <Field label="Acknowledge Note">
                    <Input value={ackNote} onChange={(e) => setAckNote(e.target.value)} />
                  </Field>
                  <Field label="Resolve Note">
                    <Input value={resolveNote} onChange={(e) => setResolveNote(e.target.value)} />
                  </Field>
                </div>

                <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Button disabled={busy} variant="primary" onClick={createManualAlert}>
                    Create Alert
                  </Button>
                </div>
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                  <div style={{ fontWeight: 900, marginBottom: 10 }}>Stats</div>
                  {alertsState.stats ? <JsonBlock value={alertsState.stats} /> : <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Refresh Alerts”.</div>}
                </div>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                  <div style={{ fontWeight: 900, marginBottom: 10 }}>Critical Alerts</div>
                  {alertsState.critical ? <JsonBlock value={alertsState.critical} /> : <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Refresh Alerts”.</div>}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
              <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <div style={{ fontWeight: 900 }}>Active Alerts (user)</div>
                  <Button
                    variant="ghost"
                    onClick={() => downloadJson("active_alerts.json", alertsState.active)}
                    disabled={!alertsState.active}
                  >
                    Export
                  </Button>
                </div>

                {alertsState.active && Array.isArray(alertsState.active.alerts) ? (
                  <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
                    {alertsState.active.alerts.map((a) => (
                      <div
                        key={a.alert_id || a._id}
                        style={{
                          border: "1px solid #e2e8f0",
                          borderRadius: 14,
                          padding: 12,
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          gap: 10,
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                            <div style={{ fontWeight: 900 }}>{a.title || a.alert_type}</div>
                            <StatPill
                              label="Severity"
                              value={a.severity}
                              tone={a.severity === "critical" ? "bad" : a.severity === "high" ? "warn" : "neutral"}
                            />
                            <StatPill label="Status" value={a.status} />
                            <StatPill label="Priority" value={a.priority ?? "-"} tone={Number(a.priority) >= 8 ? "bad" : "neutral"} />
                            <StatPill label="Escalation" value={a.escalation_level ?? 0} tone={Number(a.escalation_level) >= 2 ? "warn" : "neutral"} />
                          </div>
                          <div style={{ marginTop: 6, color: "#334155", fontWeight: 700 }}>{a.message}</div>
                          <div style={{ marginTop: 6, fontSize: 12, color: "#64748b", fontWeight: 800 }}>
                            ID: {a.alert_id}
                          </div>
                        </div>
                        <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                          <Button disabled={busy} variant="ghost" onClick={() => acknowledgeAlert(a.alert_id)}>
                            Acknowledge
                          </Button>
                          <Button disabled={busy} variant="primary" onClick={() => resolveAlert(a.alert_id)}>
                            Resolve
                          </Button>
                          <Button disabled={busy} variant="danger" onClick={() => escalateAlert(a.alert_id)}>
                            Escalate
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ marginTop: 10, color: "#64748b", fontWeight: 800 }}>No data yet. Click “Refresh Alerts”.</div>
                )}
              </div>

              <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                <div style={{ fontWeight: 900, marginBottom: 10 }}>Patient Alerts</div>
                {alertsState.patient ? <JsonBlock value={alertsState.patient} /> : <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Refresh Alerts”.</div>}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "stats" ? (
          <div
            style={{
              border: "none",
              borderRadius: 24,
              padding: 24,
              background: "rgba(255,255,255,0.95)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5)",
              backdropFilter: "blur(20px)",
            }}
          >
            <SectionTitle
              title="� Patient History & Trends"
              subtitle="View past measurements and see how the patient's health is changing over time"
            />

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button disabled={busy} variant="primary" onClick={refreshVitalsViews}>
                Refresh Vitals
              </Button>
              <Button disabled={busy} variant="ghost" onClick={assessRiskFromDb}>
                Assess Risk From DB
              </Button>
              <Button
                disabled={busy}
                variant="ghost"
                onClick={() => downloadJson("vitals_snapshot.json", vitalsView)}
              >
                Export Snapshot
              </Button>
            </div>

            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                <div style={{ fontWeight: 900, marginBottom: 10 }}>Patient Stats</div>
                {vitalsView.patientStats ? (
                  <div style={{ display: "grid", gap: 10 }}>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <StatPill label="Total" value={vitalsView.patientStats.statistics?.total ?? "-"} />
                      <StatPill
                        label="Abnormal"
                        value={vitalsView.patientStats.statistics?.abnormal ?? "-"}
                        tone={Number(vitalsView.patientStats.statistics?.abnormal) > 0 ? "warn" : "good"}
                      />
                      <StatPill
                        label="Critical"
                        value={vitalsView.patientStats.statistics?.critical ?? "-"}
                        tone={Number(vitalsView.patientStats.statistics?.critical) > 0 ? "bad" : "good"}
                      />
                    </div>

                    {vitalsView.patientStats.statistics?.averages ? (
                      <div style={{ display: "grid", gap: 8 }}>
                        {[
                          ["avg_heart_rate", "Avg HR", 140, "#2563eb"],
                          ["avg_systolic_bp", "Avg SBP", 200, "#7c3aed"],
                          ["avg_diastolic_bp", "Avg DBP", 140, "#7c3aed"],
                          ["avg_blood_sugar", "Avg Sugar", 300, "#ea580c"],
                          ["avg_temperature", "Avg Temp", 42, "#dc2626"],
                          ["avg_oxygen_sat", "Avg SpO2", 100, "#16a34a"],
                        ].map(([k, label, max, color]) => (
                          <div key={k} style={{ display: "grid", gridTemplateColumns: "140px 1fr 60px", gap: 10, alignItems: "center" }}>
                            <div style={{ fontWeight: 800, color: "#334155" }}>{label}</div>
                            <InlineBar
                              value={vitalsView.patientStats.statistics.averages[k]}
                              max={max}
                              color={color}
                            />
                            <div style={{ fontWeight: 900, textAlign: "right" }}>
                              {Number(vitalsView.patientStats.statistics.averages[k] ?? 0).toFixed(1)}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: "#64748b", fontWeight: 800 }}>No averages found.</div>
                    )}
                  </div>
                ) : (
                  <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Refresh Vitals”.</div>
                )}
              </div>

              <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                <div style={{ fontWeight: 900, marginBottom: 10 }}>Latest Risk From DB (raw)</div>
                {riskFromDbResult ? <JsonBlock value={riskFromDbResult} /> : <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Assess Risk From DB”.</div>}
              </div>
            </div>

            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                <div style={{ fontWeight: 900, marginBottom: 10 }}>Latest Vitals (user)</div>
                {vitalsView.latestVitals ? <JsonBlock value={vitalsView.latestVitals} /> : <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Refresh Vitals”.</div>}
              </div>
              <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                <div style={{ fontWeight: 900, marginBottom: 10 }}>Abnormal Vitals (patient)</div>
                {vitalsView.abnormalVitals ? <JsonBlock value={vitalsView.abnormalVitals} /> : <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Refresh Vitals”.</div>}
              </div>
            </div>

            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                <div style={{ fontWeight: 900, marginBottom: 10 }}>Patient Vitals (sample)</div>
                {vitalsView.patientVitals ? <JsonBlock value={vitalsView.patientVitals} /> : <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Refresh Vitals”.</div>}
              </div>
              <div style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14 }}>
                <div style={{ fontWeight: 900, marginBottom: 10 }}>User Vitals (sample)</div>
                {vitalsView.userVitals ? <JsonBlock value={vitalsView.userVitals} /> : <div style={{ color: "#64748b", fontWeight: 800 }}>Click “Refresh Vitals”.</div>}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "batch" ? (
          <div
            style={{
              border: "none",
              borderRadius: 24,
              padding: 24,
              background: "rgba(255,255,255,0.95)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5)",
              backdropFilter: "blur(20px)",
            }}
          >
            <SectionTitle
              title="👥 Check Multiple Patients"
              subtitle="Analyze health risks for several patients at once to save time"
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ display: "grid", gap: 10 }}>
                <Field label="Batch JSON">
                  <Textarea value={batchJson} onChange={(e) => setBatchJson(e.target.value)} />
                </Field>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Button disabled={busy} variant="primary" onClick={runBatchAssess}>
                    Run Batch
                  </Button>
                  <Button
                    disabled={busy}
                    variant="ghost"
                    onClick={() => downloadJson("batch_payload.json", safeJsonParse(batchJson, []))}
                  >
                    Export Payload
                  </Button>
                </div>
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ fontWeight: 900 }}>Last Response</div>
                <JsonBlock value={riskResult || { note: "No response yet" }} />
              </div>
            </div>
          </div>
        ) : null}

        {tab === "logs" ? (
          <div
            style={{
              border: "none",
              borderRadius: 24,
              padding: 24,
              background: "rgba(255,255,255,0.95)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5)",
              backdropFilter: "blur(20px)",
            }}
          >
            <SectionTitle
              title="� System Activity"
              subtitle="See what actions have been performed in the system (for troubleshooting)"
            />

            <div
              ref={logRef}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: 14,
                padding: 12,
                maxHeight: 520,
                overflow: "auto",
                background: "#ffffff",
              }}
            >
              {requestLog.length ? (
                <div style={{ display: "grid", gap: 10 }}>
                  {requestLog.map((r, i) => (
                    <div
                      key={i}
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: 14,
                        padding: 12,
                        background: r.ok ? "#ffffff" : "#fff1f2",
                      }}
                    >
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                        <StatPill label="Method" value={r.method} />
                        <StatPill label="ms" value={r.ms} />
                        <StatPill label="OK" value={String(!!r.ok)} tone={r.ok ? "good" : "bad"} />
                        <div style={{ fontWeight: 900, wordBreak: "break-all" }}>{r.url}</div>
                      </div>
                      <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <div>
                          <div style={{ fontWeight: 900, marginBottom: 6 }}>Request</div>
                          <JsonBlock value={r.body ?? { note: "(no body)" }} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 900, marginBottom: 6 }}>Response</div>
                          <JsonBlock value={r.ok ? r.data : r.error} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: "#64748b", fontWeight: 800 }}>No calls yet.</div>
              )}
            </div>
          </div>
        ) : null}

        <div style={{ 
          fontSize: 13, 
          color: "rgba(255,255,255,0.9)", 
          fontWeight: 700, 
          paddingBottom: 12,
          textAlign: "center",
          background: "rgba(255,255,255,0.1)",
          padding: "16px",
          borderRadius: 16,
          backdropFilter: "blur(10px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
        }}>
          💡 <strong>Pro Tip:</strong> Backend running at port 8000 • Open{" "}
          <a href="http://127.0.0.1:8000/docs" target="_blank" rel="noopener noreferrer" style={{
            color: "#fff",
            textDecoration: "underline",
            fontWeight: 900,
          }}>
            /docs
          </a>
          {" "}for interactive API testing
        </div>
      </div>
    </div>
  );
}
