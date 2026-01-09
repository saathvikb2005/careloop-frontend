import React, { useState } from 'react';
import { useHealthData } from '../context/HealthDataContext';
import Header from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import Card from '../components/Card';
import Button from '../components/Button';
import MedicationTracker from '../components/MedicationTracker';
import './MedicalHistory.css';

const MedicalHistory = () => {
  const { medicalHistory, updateMedicalHistory, addMedication, addAllergy, addCondition, userRole } = useHealthData();
  const [activeTab, setActiveTab] = useState('conditions');
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all'); // all, last30, last90, last365

  // Form states
  const [conditionForm, setConditionForm] = useState({
    name: '',
    diagnosedDate: '',
    severity: 'mild',
    notes: ''
  });

  const [medicationForm, setMedicationForm] = useState({
    name: '',
    dosage: '',
    frequency: '',
    startDate: '',
    prescribedBy: ''
  });

  const [allergyForm, setAllergyForm] = useState({
    allergen: '',
    severity: 'mild',
    reaction: '',
    diagnosedDate: ''
  });

  const [hospitalizationForm, setHospitalizationForm] = useState({
    date: '',
    hospital: '',
    reason: '',
    duration: '',
    outcome: ''
  });

  const [familyHistoryForm, setFamilyHistoryForm] = useState({
    condition: '',
    relation: '',
    ageOfOnset: ''
  });

  const [immunizationForm, setImmunizationForm] = useState({
    vaccine: '',
    date: '',
    boosterDue: '',
    administeredBy: ''
  });

  // Handle form submissions
  const handleAddCondition = () => {
    if (conditionForm.name && conditionForm.diagnosedDate) {
      addCondition({
        ...conditionForm,
        id: `cond_${Date.now()}`
      });
      setConditionForm({ name: '', diagnosedDate: '', severity: 'mild', notes: '' });
      setShowAddForm(false);
    }
  };

  const handleAddMedication = () => {
    if (medicationForm.name && medicationForm.dosage) {
      addMedication({
        ...medicationForm,
        id: `med_${Date.now()}`
      });
      setMedicationForm({ name: '', dosage: '', frequency: '', startDate: '', prescribedBy: '' });
      setShowAddForm(false);
    }
  };

  const handleAddAllergy = () => {
    if (allergyForm.allergen) {
      addAllergy({
        ...allergyForm,
        id: `allergy_${Date.now()}`
      });
      setAllergyForm({ allergen: '', severity: 'mild', reaction: '', diagnosedDate: '' });
      setShowAddForm(false);
    }
  };

  const handleAddHospitalization = () => {
    if (hospitalizationForm.date && hospitalizationForm.reason) {
      const hospitalizations = [...(medicalHistory.hospitalizations || []), {
        ...hospitalizationForm,
        id: `hosp_${Date.now()}`
      }];
      updateMedicalHistory('hospitalizations', hospitalizations);
      setHospitalizationForm({ date: '', hospital: '', reason: '', duration: '', outcome: '' });
      setShowAddForm(false);
    }
  };

  const handleAddFamilyHistory = () => {
    if (familyHistoryForm.condition && familyHistoryForm.relation) {
      const familyHistory = [...(medicalHistory.familyHistory || []), {
        ...familyHistoryForm,
        id: `fh_${Date.now()}`
      }];
      updateMedicalHistory('familyHistory', familyHistory);
      setFamilyHistoryForm({ condition: '', relation: '', ageOfOnset: '' });
      setShowAddForm(false);
    }
  };

  const handleAddImmunization = () => {
    if (immunizationForm.vaccine && immunizationForm.date) {
      const immunizations = [...(medicalHistory.immunizations || []), {
        ...immunizationForm,
        id: `imm_${Date.now()}`
      }];
      updateMedicalHistory('immunizations', immunizations);
      setImmunizationForm({ vaccine: '', date: '', boosterDue: '', administeredBy: '' });
      setShowAddForm(false);
    }
  };

  // Delete functions
  const handleDelete = (category, id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      const updatedList = medicalHistory[category].filter(item => item.id !== id);
      updateMedicalHistory(category, updatedList);
    }
  };

  // Filter by date
  const filterByDate = (items) => {
    if (dateFilter === 'all') return items;
    
    const now = new Date();
    const daysAgo = {
      'last30': 30,
      'last90': 90,
      'last365': 365
    }[dateFilter];

    const cutoffDate = new Date(now.setDate(now.getDate() - daysAgo));
    
    return items.filter(item => {
      const itemDate = new Date(item.diagnosedDate || item.date || item.startDate);
      return itemDate >= cutoffDate;
    });
  };

  // Filter by search
  const filterBySearch = (items) => {
    if (!searchQuery) return items;
    const query = searchQuery.toLowerCase();
    return items.filter(item => 
      JSON.stringify(item).toLowerCase().includes(query)
    );
  };

  const applyFilters = (items) => {
    return filterBySearch(filterByDate(items || []));
  };

  // Render tab content
  const renderConditions = () => {
    const filteredConditions = applyFilters(medicalHistory.conditions || []);
    
    return (
      <div className="tab-content">
        {filteredConditions.length === 0 ? (
          <p className="empty-state">No medical conditions recorded. Add one to get started.</p>
        ) : (
          <div className="items-grid">
            {filteredConditions.map(condition => (
              <Card key={condition.id} className="history-item">
                <div className="item-header">
                  <h3>{condition.name}</h3>
                  <span className={`severity-badge ${condition.severity}`}>
                    {condition.severity}
                  </span>
                </div>
                <div className="item-details">
                  <p><strong>Diagnosed:</strong> {new Date(condition.diagnosedDate).toLocaleDateString()}</p>
                  {condition.notes && <p><strong>Notes:</strong> {condition.notes}</p>}
                </div>
                <Button 
                  variant="danger" 
                  size="small" 
                  onClick={() => handleDelete('conditions', condition.id)}
                >
                  Delete
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderMedications = () => {
    return (
      <div className="tab-content">
        <MedicationTracker />
      </div>
    );
  };

  const renderAllergies = () => {
    const filteredAllergies = applyFilters(medicalHistory.allergies || []);
    
    return (
      <div className="tab-content">
        {filteredAllergies.length === 0 ? (
          <p className="empty-state">No allergies recorded. Add one to get started.</p>
        ) : (
          <div className="items-grid">
            {filteredAllergies.map(allergy => (
              <Card key={allergy.id} className="history-item allergy-item">
                <div className="item-header">
                  <h3>⚠️ {allergy.allergen}</h3>
                  <span className={`severity-badge ${allergy.severity}`}>
                    {allergy.severity}
                  </span>
                </div>
                <div className="item-details">
                  {allergy.reaction && <p><strong>Reaction:</strong> {allergy.reaction}</p>}
                  {allergy.diagnosedDate && (
                    <p><strong>Diagnosed:</strong> {new Date(allergy.diagnosedDate).toLocaleDateString()}</p>
                  )}
                </div>
                <Button 
                  variant="danger" 
                  size="small" 
                  onClick={() => handleDelete('allergies', allergy.id)}
                >
                  Delete
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderHospitalizations = () => {
    const filteredHospitalizations = applyFilters(medicalHistory.hospitalizations || []);
    
    return (
      <div className="tab-content">
        {filteredHospitalizations.length === 0 ? (
          <p className="empty-state">No hospitalizations recorded.</p>
        ) : (
          <div className="timeline">
            {filteredHospitalizations
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map(hosp => (
                <Card key={hosp.id} className="timeline-item">
                  <div className="timeline-date">
                    {new Date(hosp.date).toLocaleDateString()}
                  </div>
                  <div className="timeline-content">
                    <h3>{hosp.reason}</h3>
                    <p><strong>Hospital:</strong> {hosp.hospital}</p>
                    {hosp.duration && <p><strong>Duration:</strong> {hosp.duration}</p>}
                    {hosp.outcome && <p><strong>Outcome:</strong> {hosp.outcome}</p>}
                  </div>
                  <Button 
                    variant="danger" 
                    size="small" 
                    onClick={() => handleDelete('hospitalizations', hosp.id)}
                  >
                    Delete
                  </Button>
                </Card>
              ))}
          </div>
        )}
      </div>
    );
  };

  const renderFamilyHistory = () => {
    const filteredFamilyHistory = applyFilters(medicalHistory.familyHistory || []);
    
    return (
      <div className="tab-content">
        {filteredFamilyHistory.length === 0 ? (
          <p className="empty-state">No family history recorded.</p>
        ) : (
          <div className="items-grid">
            {filteredFamilyHistory.map(item => (
              <Card key={item.id} className="history-item">
                <div className="item-header">
                  <h3>{item.condition}</h3>
                  <span className="relation-badge">{item.relation}</span>
                </div>
                <div className="item-details">
                  {item.ageOfOnset && <p><strong>Age of Onset:</strong> {item.ageOfOnset}</p>}
                </div>
                <Button 
                  variant="danger" 
                  size="small" 
                  onClick={() => handleDelete('familyHistory', item.id)}
                >
                  Delete
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderImmunizations = () => {
    const filteredImmunizations = applyFilters(medicalHistory.immunizations || []);
    
    return (
      <div className="tab-content">
        {filteredImmunizations.length === 0 ? (
          <p className="empty-state">No immunizations recorded.</p>
        ) : (
          <div className="items-grid">
            {filteredImmunizations.map(imm => (
              <Card key={imm.id} className="history-item">
                <div className="item-header">
                  <h3>💉 {imm.vaccine}</h3>
                </div>
                <div className="item-details">
                  <p><strong>Date:</strong> {new Date(imm.date).toLocaleDateString()}</p>
                  {imm.boosterDue && (
                    <p><strong>Booster Due:</strong> {new Date(imm.boosterDue).toLocaleDateString()}</p>
                  )}
                  {imm.administeredBy && <p><strong>Administered By:</strong> {imm.administeredBy}</p>}
                </div>
                <Button 
                  variant="danger" 
                  size="small" 
                  onClick={() => handleDelete('immunizations', imm.id)}
                >
                  Delete
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Render add form based on active tab
  const renderAddForm = () => {
    switch (activeTab) {
      case 'conditions':
        return (
          <Card className="add-form">
            <h3>Add Medical Condition</h3>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="condition-name">Condition Name *</label>
                <input
                  id="condition-name"
                  type="text"
                  placeholder="e.g., Hypertension, Diabetes"
                  value={conditionForm.name}
                  onChange={(e) => setConditionForm({ ...conditionForm, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="diagnosed-date">Diagnosed Date *</label>
                <input
                  id="diagnosed-date"
                  type="date"
                  value={conditionForm.diagnosedDate}
                  onChange={(e) => setConditionForm({ ...conditionForm, diagnosedDate: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="condition-severity">Severity</label>
                <select
                  id="condition-severity"
                  value={conditionForm.severity}
                  onChange={(e) => setConditionForm({ ...conditionForm, severity: e.target.value })}
                >
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                </select>
              </div>
              <div className="form-field full-width">
                <label htmlFor="condition-notes">Notes</label>
                <textarea
                  id="condition-notes"
                  placeholder="Additional information about the condition"
                  value={conditionForm.notes}
                  onChange={(e) => setConditionForm({ ...conditionForm, notes: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <Button onClick={handleAddCondition}>Add Condition</Button>
              <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
            </div>
          </Card>
        );

      case 'medications':
        return (
          <Card className="add-form">
            <h3>Add Medication</h3>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="medication-name">Medication Name *</label>
                <input
                  id="medication-name"
                  type="text"
                  placeholder="e.g., Lisinopril, Metformin"
                  value={medicationForm.name}
                  onChange={(e) => setMedicationForm({ ...medicationForm, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="medication-dosage">Dosage *</label>
                <input
                  id="medication-dosage"
                  type="text"
                  placeholder="e.g., 50mg, 2 tablets"
                  value={medicationForm.dosage}
                  onChange={(e) => setMedicationForm({ ...medicationForm, dosage: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="medication-frequency">Frequency</label>
                <input
                  id="medication-frequency"
                  type="text"
                  placeholder="e.g., Twice daily, Every 8 hours"
                  value={medicationForm.frequency}
                  onChange={(e) => setMedicationForm({ ...medicationForm, frequency: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="medication-start-date">Start Date</label>
                <input
                  id="medication-start-date"
                  type="date"
                  value={medicationForm.startDate}
                  onChange={(e) => setMedicationForm({ ...medicationForm, startDate: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="medication-prescribed-by">Prescribed By</label>
                <input
                  id="medication-prescribed-by"
                  type="text"
                  placeholder="Doctor's name"
                  value={medicationForm.prescribedBy}
                  onChange={(e) => setMedicationForm({ ...medicationForm, prescribedBy: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <Button onClick={handleAddMedication}>Add Medication</Button>
              <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
            </div>
          </Card>
        );

      case 'allergies':
        return (
          <Card className="add-form">
            <h3>Add Allergy</h3>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="allergen-name">Allergen *</label>
                <input
                  id="allergen-name"
                  type="text"
                  placeholder="e.g., Penicillin, Peanuts, Latex"
                  value={allergyForm.allergen}
                  onChange={(e) => setAllergyForm({ ...allergyForm, allergen: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="allergy-severity">Severity</label>
                <select
                  id="allergy-severity"
                  value={allergyForm.severity}
                  onChange={(e) => setAllergyForm({ ...allergyForm, severity: e.target.value })}
                >
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                  <option value="life-threatening">Life-Threatening</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="allergy-reaction">Reaction</label>
                <input
                  id="allergy-reaction"
                  type="text"
                  placeholder="e.g., Skin rash, Difficulty breathing"
                  value={allergyForm.reaction}
                  onChange={(e) => setAllergyForm({ ...allergyForm, reaction: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="allergy-diagnosed-date">Diagnosed Date</label>
                <input
                  id="allergy-diagnosed-date"
                  type="date"
                  value={allergyForm.diagnosedDate}
                  onChange={(e) => setAllergyForm({ ...allergyForm, diagnosedDate: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <Button onClick={handleAddAllergy}>Add Allergy</Button>
              <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
            </div>
          </Card>
        );

      case 'hospitalizations':
        return (
          <Card className="add-form">
            <h3>Add Hospitalization</h3>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="hosp-date">Admission Date *</label>
                <input
                  id="hosp-date"
                  type="date"
                  value={hospitalizationForm.date}
                  onChange={(e) => setHospitalizationForm({ ...hospitalizationForm, date: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="hosp-name">Hospital Name</label>
                <input
                  id="hosp-name"
                  type="text"
                  placeholder="e.g., City General Hospital"
                  value={hospitalizationForm.hospital}
                  onChange={(e) => setHospitalizationForm({ ...hospitalizationForm, hospital: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="hosp-reason">Reason for Admission *</label>
                <input
                  id="hosp-reason"
                  type="text"
                  placeholder="e.g., Chest pain, Surgery"
                  value={hospitalizationForm.reason}
                  onChange={(e) => setHospitalizationForm({ ...hospitalizationForm, reason: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="hosp-duration">Duration</label>
                <input
                  id="hosp-duration"
                  type="text"
                  placeholder="e.g., 3 days, 1 week"
                  value={hospitalizationForm.duration}
                  onChange={(e) => setHospitalizationForm({ ...hospitalizationForm, duration: e.target.value })}
                />
              </div>
              <div className="form-field full-width">
                <label htmlFor="hosp-outcome">Outcome/Notes</label>
                <textarea
                  id="hosp-outcome"
                  placeholder="Treatment outcome and additional notes"
                  value={hospitalizationForm.outcome}
                  onChange={(e) => setHospitalizationForm({ ...hospitalizationForm, outcome: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <Button onClick={handleAddHospitalization}>Add Hospitalization</Button>
              <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
            </div>
          </Card>
        );

      case 'family':
        return (
          <Card className="add-form">
            <h3>Add Family History</h3>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="family-condition">Condition *</label>
                <input
                  id="family-condition"
                  type="text"
                  placeholder="e.g., Heart disease, Cancer"
                  value={familyHistoryForm.condition}
                  onChange={(e) => setFamilyHistoryForm({ ...familyHistoryForm, condition: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="family-relation">Relation</label>
                <input
                  id="family-relation"
                  type="text"
                  placeholder="e.g., Father, Grandmother"
                  value={familyHistoryForm.relation}
                  onChange={(e) => setFamilyHistoryForm({ ...familyHistoryForm, relation: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="family-age-onset">Age of Onset</label>
                <input
                  id="family-age-onset"
                  type="text"
                  placeholder="e.g., 55 years"
                  value={familyHistoryForm.ageOfOnset}
                  onChange={(e) => setFamilyHistoryForm({ ...familyHistoryForm, ageOfOnset: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <Button onClick={handleAddFamilyHistory}>Add Family History</Button>
              <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
            </div>
          </Card>
        );

      case 'immunizations':
        return (
          <Card className="add-form">
            <h3>Add Immunization</h3>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="vaccine-name">Vaccine Name *</label>
                <input
                  id="vaccine-name"
                  type="text"
                  placeholder="e.g., COVID-19, Flu shot"
                  value={immunizationForm.vaccine}
                  onChange={(e) => setImmunizationForm({ ...immunizationForm, vaccine: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="vaccine-date">Date Administered</label>
                <input
                  id="vaccine-date"
                  type="date"
                  value={immunizationForm.date}
                  onChange={(e) => setImmunizationForm({ ...immunizationForm, date: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="vaccine-booster">Booster Due</label>
                <input
                  id="vaccine-booster"
                  type="date"
                  value={immunizationForm.boosterDue}
                  onChange={(e) => setImmunizationForm({ ...immunizationForm, boosterDue: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="vaccine-administered-by">Administered By</label>
                <input
                  id="vaccine-administered-by"
                  type="text"
                  placeholder="e.g., City Clinic, Dr. Smith"
                  value={immunizationForm.administeredBy}
                  onChange={(e) => setImmunizationForm({ ...immunizationForm, administeredBy: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <Button onClick={handleAddImmunization}>Add Immunization</Button>
              <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
            </div>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="medical-history-container">
        <div className="page-header">
          <h1>📋 Medical History</h1>
          <p className="subtitle">Comprehensive health records and medical information</p>
          
          {/* Role-based Banner */}
          {userRole === 'patient' && (
            <div className="role-banner patient-banner">
              <div className="banner-icon">👨‍⚕️</div>
              <div className="banner-content">
                <strong>Managed by Your Caregiver</strong>
                <p>Your caregiver helps keep this information up to date. You can view all records below.</p>
              </div>
            </div>
          )}
          
          {userRole === 'caregiver' && (
            <div className="role-banner caregiver-banner">
              <div className="banner-icon">🔧</div>
              <div className="banner-content">
                <strong>Primary Management Role</strong>
                <p>You are responsible for maintaining accurate medical records for the patient.</p>
              </div>
            </div>
          )}
        </div>

        {/* Search and Filter */}
        <Card className="filters-card">
          <div className="filters-row">
            <input
              type="text"
              className="search-input"
              placeholder="🔍 Search medical records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select 
              className="date-filter"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option value="all">All Time</option>
              <option value="last30">Last 30 Days</option>
              <option value="last90">Last 90 Days</option>
              <option value="last365">Last Year</option>
            </select>
            <Button onClick={() => setShowAddForm(true)}>
              + Add New
            </Button>
          </div>
        </Card>

        {/* Tabs */}
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'conditions' ? 'active' : ''}`}
            onClick={() => { setActiveTab('conditions'); setShowAddForm(false); }}
          >
            🩺 Conditions
            <span className="tab-count">{medicalHistory.conditions?.length || 0}</span>
          </button>
          <button 
            className={`tab ${activeTab === 'medications' ? 'active' : ''}`}
            onClick={() => { setActiveTab('medications'); setShowAddForm(false); }}
          >
            💊 Medications
            <span className="tab-count">{medicalHistory.medications?.length || 0}</span>
          </button>
          <button 
            className={`tab ${activeTab === 'allergies' ? 'active' : ''}`}
            onClick={() => { setActiveTab('allergies'); setShowAddForm(false); }}
          >
            ⚠️ Allergies
            <span className="tab-count">{medicalHistory.allergies?.length || 0}</span>
          </button>
          <button 
            className={`tab ${activeTab === 'hospitalizations' ? 'active' : ''}`}
            onClick={() => { setActiveTab('hospitalizations'); setShowAddForm(false); }}
          >
            🏥 Hospitalizations
            <span className="tab-count">{medicalHistory.hospitalizations?.length || 0}</span>
          </button>
          <button 
            className={`tab ${activeTab === 'family' ? 'active' : ''}`}
            onClick={() => { setActiveTab('family'); setShowAddForm(false); }}
          >
            👪 Family History
            <span className="tab-count">{medicalHistory.familyHistory?.length || 0}</span>
          </button>
          <button 
            className={`tab ${activeTab === 'immunizations' ? 'active' : ''}`}
            onClick={() => { setActiveTab('immunizations'); setShowAddForm(false); }}
          >
            💉 Immunizations
            <span className="tab-count">{medicalHistory.immunizations?.length || 0}</span>
          </button>
        </div>

        {/* Add Form */}
        {showAddForm && renderAddForm()}

        {/* Tab Content */}
        {activeTab === 'conditions' && renderConditions()}
        {activeTab === 'medications' && renderMedications()}
        {activeTab === 'allergies' && renderAllergies()}
        {activeTab === 'hospitalizations' && renderHospitalizations()}
        {activeTab === 'family' && renderFamilyHistory()}
        {activeTab === 'immunizations' && renderImmunizations()}
      </div>
    </>
  );
};

export default MedicalHistory;
