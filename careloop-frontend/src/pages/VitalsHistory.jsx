import React, { useState, useEffect, useRef } from 'react';
import { useHealthData } from '../context/HealthDataContext';
import Header from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import Card from '../components/Card';
import Button from '../components/Button';
import './VitalsHistory.css';

const VitalsHistory = () => {
  const { vitalsHistory } = useHealthData();
  const [dateRange, setDateRange] = useState('7days');
  const [selectedVital, setSelectedVital] = useState('all');
  const canvasRefs = {
    bp: useRef(null),
    hr: useRef(null),
    spo2: useRef(null),
    bs: useRef(null)
  };

  // Filter vitals by date range
  const getFilteredVitals = () => {
    if (!vitalsHistory || vitalsHistory.length === 0) return [];

    const now = new Date();
    const daysMap = {
      '7days': 7,
      '30days': 30,
      '90days': 90,
      'custom': 365
    };
    const daysAgo = daysMap[dateRange] || 7;
    const cutoffDate = new Date(now.setDate(now.getDate() - daysAgo));

    return vitalsHistory
      .filter(v => new Date(v.timestamp) >= cutoffDate)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  };

  const filteredVitals = getFilteredVitals();

  // Calculate statistics
  const calculateStats = (vital) => {
    if (filteredVitals.length === 0) return { avg: 0, min: 0, max: 0, std: 0 };

    let values = [];
    if (vital === 'bp') {
      values = filteredVitals.map(v => v.systolic);
    } else if (vital === 'heartRate') {
      values = filteredVitals.map(v => v.heartRate);
    } else if (vital === 'spo2') {
      values = filteredVitals.map(v => v.spo2);
    } else if (vital === 'bloodSugar') {
      values = filteredVitals.map(v => v.bloodSugar);
    }

    values = values.filter(v => v != null && !isNaN(v));
    if (values.length === 0) return { avg: 0, min: 0, max: 0, std: 0 };

    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const std = Math.sqrt(
      values.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / values.length
    );

    return {
      avg: avg.toFixed(1),
      min,
      max,
      std: std.toFixed(1)
    };
  };

  // Draw charts using Canvas API
  useEffect(() => {
    if (filteredVitals.length === 0) return;

    // Blood Pressure Chart
    if (canvasRefs.bp.current && (selectedVital === 'all' || selectedVital === 'bp')) {
      drawChart(canvasRefs.bp.current, {
        data: filteredVitals.map(v => ({ x: new Date(v.timestamp), y: v.systolic })),
        data2: filteredVitals.map(v => ({ x: new Date(v.timestamp), y: v.diastolic })),
        color: '#ef4444',
        color2: '#f97316',
        label: 'Systolic',
        label2: 'Diastolic',
        yRange: [60, 200],
        zones: [
          { y: 180, color: '#fee2e2', label: 'Crisis' },
          { y: 140, color: '#fef3c7', label: 'High' },
          { y: 120, color: '#d1fae5', label: 'Normal' },
          { y: 90, color: '#fef3c7', label: 'Low' }
        ]
      });
    }

    // Heart Rate Chart
    if (canvasRefs.hr.current && (selectedVital === 'all' || selectedVital === 'hr')) {
      drawChart(canvasRefs.hr.current, {
        data: filteredVitals.map(v => ({ x: new Date(v.timestamp), y: v.heartRate })),
        color: '#3b82f6',
        label: 'Heart Rate',
        yRange: [40, 160],
        zones: [
          { y: 120, color: '#fee2e2', label: 'Very High' },
          { y: 100, color: '#fef3c7', label: 'High' },
          { y: 60, color: '#d1fae5', label: 'Normal' },
          { y: 50, color: '#fef3c7', label: 'Low' }
        ]
      });
    }

    // SpO2 Chart
    if (canvasRefs.spo2.current && (selectedVital === 'all' || selectedVital === 'spo2')) {
      drawChart(canvasRefs.spo2.current, {
        data: filteredVitals.map(v => ({ x: new Date(v.timestamp), y: v.spo2 })),
        color: '#8b5cf6',
        label: 'SpO₂',
        yRange: [80, 100],
        zones: [
          { y: 95, color: '#d1fae5', label: 'Normal' },
          { y: 90, color: '#fef3c7', label: 'Mild Hypoxemia' },
          { y: 86, color: '#fed7aa', label: 'Moderate' },
          { y: 80, color: '#fee2e2', label: 'Severe' }
        ]
      });
    }

    // Blood Sugar Chart
    if (canvasRefs.bs.current && (selectedVital === 'all' || selectedVital === 'bs')) {
      drawChart(canvasRefs.bs.current, {
        data: filteredVitals.map(v => ({ x: new Date(v.timestamp), y: v.bloodSugar })),
        color: '#10b981',
        label: 'Blood Sugar',
        yRange: [40, 300],
        zones: [
          { y: 250, color: '#fee2e2', label: 'Very High' },
          { y: 180, color: '#fef3c7', label: 'High' },
          { y: 100, color: '#d1fae5', label: 'Normal' },
          { y: 70, color: '#fef3c7', label: 'Low' },
          { y: 40, color: '#fee2e2', label: 'Very Low' }
        ]
      });
    }
  }, [filteredVitals, selectedVital]);

  // Simple chart drawing function
  const drawChart = (canvas, options) => {
    const ctx = canvas.getContext('2d');
    const { data, data2, color, color2, label, label2, yRange, zones } = options;
    const [yMin, yMax] = yRange;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const padding = 60;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;

    // Draw zones
    zones.forEach((zone, idx) => {
      const nextZone = zones[idx + 1];
      const y1 = padding + height * (1 - (zone.y - yMin) / (yMax - yMin));
      const y2 = nextZone 
        ? padding + height * (1 - (nextZone.y - yMin) / (yMax - yMin))
        : padding + height;
      
      ctx.fillStyle = zone.color;
      ctx.fillRect(padding, y1, width, y2 - y1);
    });

    // Draw grid
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(padding + width, y);
      ctx.stroke();
    }

    // Draw Y-axis labels
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const value = yMax - ((yMax - yMin) / 5) * i;
      const y = padding + (height / 5) * i;
      ctx.fillText(Math.round(value), padding - 10, y + 5);
    }

    // Draw line chart
    if (data.length > 0) {
      const xStep = width / (data.length - 1 || 1);
      
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      data.forEach((point, i) => {
        const x = padding + xStep * i;
        const y = padding + height * (1 - (point.y - yMin) / (yMax - yMin));
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      // Draw points
      ctx.fillStyle = color;
      data.forEach((point, i) => {
        const x = padding + xStep * i;
        const y = padding + height * (1 - (point.y - yMin) / (yMax - yMin));
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Draw second line (for BP diastolic)
    if (data2 && data2.length > 0) {
      const xStep = width / (data2.length - 1 || 1);
      
      ctx.strokeStyle = color2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      data2.forEach((point, i) => {
        const x = padding + xStep * i;
        const y = padding + height * (1 - (point.y - yMin) / (yMax - yMin));
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      // Draw points
      ctx.fillStyle = color2;
      data2.forEach((point, i) => {
        const x = padding + xStep * i;
        const y = padding + height * (1 - (point.y - yMin) / (yMax - yMin));
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Draw legend
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px Arial';
    ctx.fillStyle = color;
    ctx.fillText(label, padding, 20);
    
    if (label2) {
      ctx.fillStyle = color2;
      ctx.fillText(label2, padding + 100, 20);
    }
  };

  // Export chart as PNG
  const exportChart = (vitalType) => {
    const canvas = canvasRefs[vitalType].current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${vitalType}_chart_${new Date().toISOString().split('T')[0]}.png`;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="vitals-history-container">
        <div className="page-header">
          <h1>📈 Vitals History</h1>
          <p className="subtitle">Track your vital signs trends over time</p>
        </div>

        {/* Filters */}
        <Card className="filters-card">
          <div className="filters-row">
            <div className="filter-group">
              <label>Date Range:</label>
              <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
              </select>
            </div>
            <div className="filter-group">
              <label>Vital Sign:</label>
              <select value={selectedVital} onChange={(e) => setSelectedVital(e.target.value)}>
                <option value="all">All Vitals</option>
                <option value="bp">Blood Pressure</option>
                <option value="hr">Heart Rate</option>
                <option value="spo2">SpO₂</option>
                <option value="bs">Blood Sugar</option>
              </select>
            </div>
            <div className="data-count">
              <strong>{filteredVitals.length}</strong> readings
            </div>
          </div>
        </Card>

        {filteredVitals.length === 0 ? (
          <Card className="empty-state-card">
            <h2>No Data Available</h2>
            <p>Start recording your vitals to see trends and statistics</p>
            <Button onClick={() => window.location.href = '/add-vitals'}>
              Add Vitals Now
            </Button>
          </Card>
        ) : (
          <>
            {/* Blood Pressure Chart */}
            {(selectedVital === 'all' || selectedVital === 'bp') && (
              <Card className="chart-card">
                <div className="chart-header">
                  <h2>🩸 Blood Pressure Trend</h2>
                  <div className="chart-stats">
                    <div className="stat">
                      <span>Avg Systolic:</span>
                      <strong>{calculateStats('bp').avg} mmHg</strong>
                    </div>
                    <div className="stat">
                      <span>Min:</span>
                      <strong>{calculateStats('bp').min}</strong>
                    </div>
                    <div className="stat">
                      <span>Max:</span>
                      <strong>{calculateStats('bp').max}</strong>
                    </div>
                    <Button size="small" onClick={() => exportChart('bp')}>
                      📥 Export
                    </Button>
                  </div>
                </div>
                <canvas ref={canvasRefs.bp} width="800" height="400" />
              </Card>
            )}

            {/* Heart Rate Chart */}
            {(selectedVital === 'all' || selectedVital === 'hr') && (
              <Card className="chart-card">
                <div className="chart-header">
                  <h2>❤️ Heart Rate Trend</h2>
                  <div className="chart-stats">
                    <div className="stat">
                      <span>Average:</span>
                      <strong>{calculateStats('heartRate').avg} bpm</strong>
                    </div>
                    <div className="stat">
                      <span>Min:</span>
                      <strong>{calculateStats('heartRate').min}</strong>
                    </div>
                    <div className="stat">
                      <span>Max:</span>
                      <strong>{calculateStats('heartRate').max}</strong>
                    </div>
                    <Button size="small" onClick={() => exportChart('hr')}>
                      📥 Export
                    </Button>
                  </div>
                </div>
                <canvas ref={canvasRefs.hr} width="800" height="400" />
              </Card>
            )}

            {/* SpO2 Chart */}
            {(selectedVital === 'all' || selectedVital === 'spo2') && (
              <Card className="chart-card">
                <div className="chart-header">
                  <h2>🫁 Blood Oxygen (SpO₂) Trend</h2>
                  <div className="chart-stats">
                    <div className="stat">
                      <span>Average:</span>
                      <strong>{calculateStats('spo2').avg}%</strong>
                    </div>
                    <div className="stat">
                      <span>Min:</span>
                      <strong>{calculateStats('spo2').min}%</strong>
                    </div>
                    <div className="stat">
                      <span>Max:</span>
                      <strong>{calculateStats('spo2').max}%</strong>
                    </div>
                    <Button size="small" onClick={() => exportChart('spo2')}>
                      📥 Export
                    </Button>
                  </div>
                </div>
                <canvas ref={canvasRefs.spo2} width="800" height="400" />
              </Card>
            )}

            {/* Blood Sugar Chart */}
            {(selectedVital === 'all' || selectedVital === 'bs') && (
              <Card className="chart-card">
                <div className="chart-header">
                  <h2>🩸 Blood Sugar Trend</h2>
                  <div className="chart-stats">
                    <div className="stat">
                      <span>Average:</span>
                      <strong>{calculateStats('bloodSugar').avg} mg/dL</strong>
                    </div>
                    <div className="stat">
                      <span>Min:</span>
                      <strong>{calculateStats('bloodSugar').min}</strong>
                    </div>
                    <div className="stat">
                      <span>Max:</span>
                      <strong>{calculateStats('bloodSugar').max}</strong>
                    </div>
                    <Button size="small" onClick={() => exportChart('bs')}>
                      📥 Export
                    </Button>
                  </div>
                </div>
                <canvas ref={canvasRefs.bs} width="800" height="400" />
              </Card>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default VitalsHistory;
