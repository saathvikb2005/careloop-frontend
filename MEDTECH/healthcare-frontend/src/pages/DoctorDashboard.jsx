import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Calendar, 
  Users, 
  FileText, 
  Clock, 
  Activity,
  TrendingUp,
  MessageSquare,
  Video,
  Phone,
  User,
  Star,
  Pill
} from "lucide-react";
import { useMode } from "../contexts/ModeContext";
import "./DoctorDashboard.css";

const DoctorDashboard = () => {
	const navigate = useNavigate();
	const { isDoctorMode } = useMode();
	const [loading, setLoading] = useState(true);
	const [doctorProfile, setDoctorProfile] = useState(null);
	const [dashboardStats, setDashboardStats] = useState({});
	const [upcomingAppointments, setUpcomingAppointments] = useState([]);
	const [recentPatients, setRecentPatients] = useState([]);
	const [quickActions, setQuickActions] = useState([]);
	const [currentUserRole, setCurrentUserRole] = useState("user");

	useEffect(() => {
		const fetchDoctorData = async () => {
			try {
				// simplified/demo data (keeps your previous logic)
				const demoDoctor = {
					name: "Dr. Priya Sharma",
					rating: 4.8,
					hospital_name: "Apollo Multi-Specialty Hospital"
				};
				setDoctorProfile(demoDoctor);

				setDashboardStats({
					totalPatients: 245,
					todayAppointments: 12,
					pendingReports: 8,
					completedConsultations: 156,
					monthlyRevenue: 45000,
					patientSatisfaction: demoDoctor.rating,
					averageWaitTime: 15
				});

				setUpcomingAppointments([
					{
						id: 1,
						patient_name: "Asha Kumar",
						time: "10:00 AM",
						type: "Consultation",
						status: "pending",
						condition: "Chest Pain"
					}
				]);

				setRecentPatients([
					{ id: "p1", name: "Ravi Patel", lastVisit: Date.now() - 86400000, condition: "Diabetes", status: "stable" },
					{ id: "p2", name: "Meera Singh", lastVisit: Date.now() - 3 * 86400000, condition: "Hypertension", status: "pending" }
				]);

				setLoading(false);
			} catch (err) {
				console.error(err);
				setLoading(false);
			}
		};
		fetchDoctorData();
	}, [navigate]);

	useEffect(() => {
		setQuickActions([
			{ title: "Schedule Appointment", desc: "Book new patient appointment", icon: Calendar, action: () => navigate("/doctor/schedule"), color: "blue" },
			{ title: "Add Patient", desc: "Register new patient", icon: Users, action: () => navigate("/doctor/patients"), color: "green" },
			{ title: "Write Prescription", desc: "Create new prescription", icon: FileText, action: () => navigate("/doctor/prescriptions"), color: "purple" },
			{ title: "Emergency Contact", desc: "Contact emergency services", icon: Phone, action: () => window.open("tel:911"), color: "red" }
		]);
	}, [navigate]);

	useEffect(() => {
		const userStr = localStorage.getItem("user");
		if (userStr) {
			try {
				const user = JSON.parse(userStr);
				setCurrentUserRole(user.role || "user");
			} catch {}
		}
	}, []);

	if (loading) {
		return (
			<div className="doctor-loading">
				<div className="spinner" />
				<p>Loading doctor dashboard...</p>
			</div>
		);
	}

	return (
		<div className="doctor-dashboard-page">
			<header className="dd-header">
				<div className="dd-header-inner">
					<div>
						<h1>Good morning, {doctorProfile?.name?.split(" ")[1] || "Doctor"}!</h1>
						<p className="muted">You have {dashboardStats.todayAppointments} appointments scheduled for today</p>
					</div>
					<div className="rating-badge">
						<Star size={20} /> <span>{dashboardStats.patientSatisfaction?.toFixed(1) || "—"}</span>
						<small>Patient Rating</small>
					</div>
				</div>
			</header>

			<section className="dd-stats">
				<div className="stat-card">
					<div className="stat-left"><Users size={20} /></div>
					<div className="stat-body">
						<h3>{dashboardStats.totalPatients}</h3>
						<p>Total Patients</p>
					</div>
				</div>

				<div className="stat-card">
					<div className="stat-left"><Calendar size={20} /></div>
					<div className="stat-body">
						<h3>{dashboardStats.todayAppointments}</h3>
						<p>Today's Appointments</p>
					</div>
				</div>

				<div className="stat-card">
					<div className="stat-left"><FileText size={20} /></div>
					<div className="stat-body">
						<h3>{dashboardStats.pendingReports}</h3>
						<p>Pending Reports</p>
					</div>
				</div>

				<div className="stat-card">
					<div className="stat-left"><Activity size={20} /></div>
					<div className="stat-body">
						<h3>{dashboardStats.completedConsultations}</h3>
						<p>Completed</p>
					</div>
				</div>
			</section>

			<section className="dd-quick-actions">
				{quickActions.map((q, i) => (
					<button key={i} className={`qa-card ${q.color}`} onClick={q.action}>
						<div className="qa-icon"><q.icon size={22} /></div>
						<div className="qa-content">
							<h4>{q.title}</h4>
							<p>{q.desc}</p>
						</div>
					</button>
				))}
			</section>

			<section className="dd-schedule-recent">
				<div className="dd-schedule">
					<div className="section-header">
						<h3>Today's Schedule</h3>
						<button className="btn small" onClick={() => navigate("/doctor/appointments")}>View All</button>
					</div>
					{upcomingAppointments.length === 0 ? (
						<div className="empty">No upcoming appointments</div>
					) : (
						upcomingAppointments.map(a => (
							<div key={a.id} className={`appointment-card ${a.status}`}>
								<div className="apt-time"><Clock size={16} /> {a.time}</div>
								<div className="apt-body">
									<h4>{a.patient_name}</h4>
									<p className="muted">{a.type} • {a.condition}</p>
								</div>
								<div className="apt-actions">
									<button className="icon"> <Video size={16} /> </button>
									<button className="icon"> <Phone size={16} /> </button>
									<button className="icon"> <MessageSquare size={16} /> </button>
								</div>
							</div>
						))
					)}
				</div>

				<div className="dd-recent-patients">
					<div className="section-header">
						<h3>Recent Patients</h3>
						<button className="btn small" onClick={() => navigate("/doctor/patients")}>View All</button>
					</div>
					<div className="patients-list">
						{recentPatients.length === 0 ? (
							<div className="empty">No recent patients</div>
						) : recentPatients.map(p => (
							<div key={p.id} className="patient-card">
								<div className="patient-avatar"><User size={24} /></div>
								<div className="patient-info">
									<h4>{p.name}</h4>
									<p className="muted">{p.condition}</p>
									<span className={`status ${p.status}`}>{p.status}</span>
								</div>
								<div className="patient-actions">
									<button className="btn tiny">View Records</button>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="dd-analytics">
				<h3>Performance Analytics</h3>
				<div className="analytics-grid">
					<div className="analytics-card">
						<h4>Patient Satisfaction</h4>
						<div className="analytics-value">{dashboardStats.patientSatisfaction || 0}/5.0</div>
						<div className="analytics-change positive">+0.2 this month</div>
					</div>
					<div className="analytics-card">
						<h4>Average Wait Time</h4>
						<div className="analytics-value">{dashboardStats.averageWaitTime || 0} min</div>
						<div className="analytics-change negative">+3 min</div>
					</div>
					<div className="analytics-card">
						<h4>Monthly Revenue</h4>
						<div className="analytics-value">₹{dashboardStats.monthlyRevenue?.toLocaleString() || "0"}</div>
						<div className="analytics-change positive">+8.5%</div>
					</div>
				</div>
			</section>
		</div>
	);
};

export default DoctorDashboard;