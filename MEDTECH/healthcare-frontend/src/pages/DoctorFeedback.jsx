import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Star, TrendingUp, Filter, Search, 
  ThumbsUp, ThumbsDown, Calendar, User, Clock, 
  BarChart3, Award, Target, Eye, Download,
  ChevronDown, Heart, Zap, BookOpen
} from 'lucide-react';
import './DoctorFeedback.css';

const DoctorFeedback = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedRating, setSelectedRating] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [feedbackData, setFeedbackData] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeedbackData();
    loadStatistics();
  }, []);

  const loadFeedbackData = () => {
    // Mock feedback data
    const mockFeedback = [
      {
        id: 1,
        patient_name: 'Sarah Johnson',
        patient_avatar: null,
        rating: 5,
        date: '2024-12-27',
        time: '2:30 PM',
        consultation_type: 'Video Call',
        feedback: 'Excellent consultation! Dr. Smith was very professional and took the time to explain everything clearly. The diagnosis was accurate and the treatment plan is working well.',
        tags: ['Professional', 'Thorough', 'Clear Communication'],
        helpful: 12,
        response: 'Thank you for your kind words! I\'m glad the treatment is helping.'
      },
      {
        id: 2,
        patient_name: 'Michael Chen',
        patient_avatar: null,
        rating: 4,
        date: '2024-12-26',
        time: '10:15 AM',
        consultation_type: 'In-Clinic',
        feedback: 'Good experience overall. Doctor was knowledgeable and the staff was friendly. Wait time was a bit long but worth it.',
        tags: ['Knowledgeable', 'Friendly'],
        helpful: 8,
        response: null
      },
      {
        id: 3,
        patient_name: 'Emily Rodriguez',
        patient_avatar: null,
        rating: 5,
        date: '2024-12-25',
        time: '4:45 PM',
        consultation_type: 'Phone Call',
        feedback: 'Amazing doctor! Very caring and listened to all my concerns. Provided excellent advice and follow-up care.',
        tags: ['Caring', 'Good Listener', 'Follow-up'],
        helpful: 15,
        response: 'I appreciate your feedback. Your health is my priority!'
      },
      {
        id: 4,
        patient_name: 'David Wilson',
        patient_avatar: null,
        rating: 3,
        date: '2024-12-24',
        time: '11:20 AM',
        consultation_type: 'Video Call',
        feedback: 'Decent consultation but felt a bit rushed. Could use more explanation time.',
        tags: ['Rushed'],
        helpful: 3,
        response: 'Thank you for the feedback. I will ensure more time for explanations in future consultations.'
      },
      {
        id: 5,
        patient_name: 'Lisa Thompson',
        patient_avatar: null,
        rating: 5,
        date: '2024-12-23',
        time: '1:00 PM',
        consultation_type: 'In-Clinic',
        feedback: 'Outstanding care! The doctor was incredibly thorough and made me feel comfortable throughout the entire visit.',
        tags: ['Thorough', 'Comfortable', 'Professional'],
        helpful: 18,
        response: null
      }
    ];
    
    setFeedbackData(mockFeedback);
    setLoading(false);
  };

  const loadStatistics = () => {
    // Mock statistics
    const mockStats = {
      totalFeedback: 248,
      averageRating: 4.6,
      positiveRating: 92,
      responseRate: 78,
      monthlyGrowth: 15,
      ratingDistribution: {
        5: 156,
        4: 72,
        3: 15,
        2: 3,
        1: 2
      },
      topTags: [
        { name: 'Professional', count: 89 },
        { name: 'Caring', count: 76 },
        { name: 'Thorough', count: 68 },
        { name: 'Clear Communication', count: 54 },
        { name: 'Good Listener', count: 45 }
      ],
      recentTrends: {
        thisWeek: 12,
        lastWeek: 8,
        thisMonth: 45,
        lastMonth: 39
      }
    };
    
    setStatistics(mockStats);
  };

  const renderStarRating = (rating, interactive = false) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={16}
          className={`star ${i <= rating ? 'filled' : 'empty'}`}
        />
      );
    }
    return stars;
  };

  const filteredFeedback = feedbackData.filter(feedback => {
    const matchesSearch = feedback.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         feedback.feedback.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRating = selectedRating === 'all' || feedback.rating === parseInt(selectedRating);
    const matchesFilter = selectedFilter === 'all' || 
                         (selectedFilter === 'responded' && feedback.response) ||
                         (selectedFilter === 'unresponded' && !feedback.response) ||
                         (selectedFilter === 'high-rating' && feedback.rating >= 4) ||
                         (selectedFilter === 'low-rating' && feedback.rating <= 3);
    
    return matchesSearch && matchesRating && matchesFilter;
  });

  const handleRespondToFeedback = (feedbackId) => {
    // Handle respond action
    console.log('Responding to feedback:', feedbackId);
  };

  return (
    <div className="doctor-feedback-container">
      {/* Enhanced Header */}
      <div className="feedback-header">
        <div className="header-background"></div>
        <div className="header-content">
          <div className="header-title-section">
            <div className="title-icon">
              <MessageSquare size={32} />
            </div>
            <div className="title-info">
              <h1 className="page-title">Patient Feedback Dashboard</h1>
              <p className="page-subtitle">Monitor and manage patient reviews and feedback</p>
            </div>
          </div>
          
          <div className="header-stats">
            <div className="stat-item">
              <div className="stat-icon">
                <Star size={20} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{statistics.averageRating || 4.6}</span>
                <span className="stat-label">Avg Rating</span>
              </div>
            </div>
            
            <div className="stat-item">
              <div className="stat-icon">
                <MessageSquare size={20} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{statistics.totalFeedback || 248}</span>
                <span className="stat-label">Total Reviews</span>
              </div>
            </div>
            
            <div className="stat-item">
              <div className="stat-icon">
                <TrendingUp size={20} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{statistics.monthlyGrowth || 15}%</span>
                <span className="stat-label">Growth</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="statistics-section">
        <div className="stats-grid">
          <div className="stat-card overall-rating">
            <div className="stat-card-header">
              <div className="stat-card-icon">
                <Star size={24} />
              </div>
              <h3>Overall Rating</h3>
            </div>
            <div className="stat-card-content">
              <div className="large-stat">
                <span className="large-number">{statistics.averageRating || 4.6}</span>
                <div className="rating-stars">
                  {renderStarRating(Math.round(statistics.averageRating || 4.6))}
                </div>
              </div>
              <div className="stat-trend positive">
                <TrendingUp size={16} />
                <span>+0.3 from last month</span>
              </div>
            </div>
          </div>

          <div className="stat-card positive-feedback">
            <div className="stat-card-header">
              <div className="stat-card-icon">
                <ThumbsUp size={24} />
              </div>
              <h3>Positive Feedback</h3>
            </div>
            <div className="stat-card-content">
              <div className="large-stat">
                <span className="large-number">{statistics.positiveRating || 92}%</span>
                <span className="stat-subtitle">4-5 Star Reviews</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: `${statistics.positiveRating || 92}%`}}></div>
              </div>
            </div>
          </div>

          <div className="stat-card response-rate">
            <div className="stat-card-header">
              <div className="stat-card-icon">
                <MessageSquare size={24} />
              </div>
              <h3>Response Rate</h3>
            </div>
            <div className="stat-card-content">
              <div className="large-stat">
                <span className="large-number">{statistics.responseRate || 78}%</span>
                <span className="stat-subtitle">Replied to Reviews</span>
              </div>
              <div className="response-breakdown">
                <div className="response-item">
                  <span className="response-label">This Week</span>
                  <span className="response-value">{statistics.recentTrends?.thisWeek || 12}</span>
                </div>
                <div className="response-item">
                  <span className="response-label">This Month</span>
                  <span className="response-value">{statistics.recentTrends?.thisMonth || 45}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="stat-card rating-distribution">
            <div className="stat-card-header">
              <div className="stat-card-icon">
                <BarChart3 size={24} />
              </div>
              <h3>Rating Distribution</h3>
            </div>
            <div className="stat-card-content">
              <div className="rating-bars">
                {[5, 4, 3, 2, 1].map(rating => {
                  const count = statistics.ratingDistribution?.[rating] || 0;
                  const percentage = statistics.totalFeedback ? (count / statistics.totalFeedback) * 100 : 0;
                  
                  return (
                    <div key={rating} className="rating-bar-item">
                      <span className="rating-label">
                        {rating} <Star size={12} />
                      </span>
                      <div className="rating-bar">
                        <div className="rating-bar-fill" style={{width: `${percentage}%`}}></div>
                      </div>
                      <span className="rating-count">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="controls-section">
        <div className="controls-card">
          <div className="search-section">
            <div className="search-input-container">
              <Search size={20} />
              <input
                type="text"
                placeholder="Search feedback by patient name or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
          
          <div className="filters-section">
            <div className="filter-group">
              <label>Filter by Status</label>
              <div className="filter-dropdown">
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Feedback</option>
                  <option value="responded">Responded</option>
                  <option value="unresponded">Needs Response</option>
                  <option value="high-rating">High Rating (4-5★)</option>
                  <option value="low-rating">Low Rating (1-3★)</option>
                </select>
                <ChevronDown size={16} />
              </div>
            </div>
            
            <div className="filter-group">
              <label>Rating</label>
              <div className="filter-dropdown">
                <select
                  value={selectedRating}
                  onChange={(e) => setSelectedRating(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
                <ChevronDown size={16} />
              </div>
            </div>
            
            <div className="filter-group">
              <label>Sort By</label>
              <div className="filter-dropdown">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="filter-select"
                >
                  <option value="recent">Most Recent</option>
                  <option value="rating-high">Highest Rating</option>
                  <option value="rating-low">Lowest Rating</option>
                  <option value="helpful">Most Helpful</option>
                </select>
                <ChevronDown size={16} />
              </div>
            </div>
          </div>
          
          <div className="actions-section">
            <button className="export-btn">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Feedback List */}
      <div className="feedback-section">
        <div className="feedback-header-row">
          <h2>Recent Feedback ({filteredFeedback.length})</h2>
        </div>
        
        <div className="feedback-list">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading feedback...</p>
            </div>
          ) : filteredFeedback.length > 0 ? (
            filteredFeedback.map(feedback => (
              <div key={feedback.id} className="feedback-card">
                <div className="feedback-header">
                  <div className="patient-info">
                    <div className="patient-avatar">
                      <User size={24} />
                    </div>
                    <div className="patient-details">
                      <h4 className="patient-name">{feedback.patient_name}</h4>
                      <div className="feedback-meta">
                        <div className="feedback-rating">
                          {renderStarRating(feedback.rating)}
                          <span className="rating-value">({feedback.rating})</span>
                        </div>
                        <div className="feedback-date">
                          <Calendar size={14} />
                          <span>{feedback.date}</span>
                        </div>
                        <div className="consultation-type">
                          <Clock size={14} />
                          <span>{feedback.consultation_type}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="feedback-actions">
                    <div className="helpful-counter">
                      <ThumbsUp size={16} />
                      <span>{feedback.helpful}</span>
                    </div>
                    {!feedback.response && (
                      <button 
                        className="respond-btn"
                        onClick={() => handleRespondToFeedback(feedback.id)}
                      >
                        Reply
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="feedback-content">
                  <p className="feedback-text">{feedback.feedback}</p>
                  
                  {feedback.tags && feedback.tags.length > 0 && (
                    <div className="feedback-tags">
                      {feedback.tags.map((tag, index) => (
                        <span key={index} className="feedback-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  {feedback.response && (
                    <div className="doctor-response">
                      <div className="response-header">
                        <User size={16} />
                        <span>Your Response</span>
                      </div>
                      <p className="response-text">{feedback.response}</p>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="no-feedback-state">
              <MessageSquare size={48} />
              <h3>No Feedback Found</h3>
              <p>No feedback matches your current filters. Try adjusting your search criteria.</p>
            </div>
          )}
        </div>
      </div>

      {/* Popular Tags Section */}
      <div className="tags-section">
        <div className="tags-card">
          <div className="tags-header">
            <h3>Popular Patient Comments</h3>
            <p>Most mentioned qualities in your reviews</p>
          </div>
          
          <div className="popular-tags">
            {statistics.topTags?.map((tag, index) => (
              <div key={index} className="popular-tag">
                <span className="tag-name">{tag.name}</span>
                <span className="tag-count">{tag.count}</span>
              </div>
            )) || (
              <>
                <div className="popular-tag">
                  <span className="tag-name">Professional</span>
                  <span className="tag-count">89</span>
                </div>
                <div className="popular-tag">
                  <span className="tag-name">Caring</span>
                  <span className="tag-count">76</span>
                </div>
                <div className="popular-tag">
                  <span className="tag-name">Thorough</span>
                  <span className="tag-count">68</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorFeedback;
