import React, { useState, useEffect, useRef } from 'react';
import { videoConsultationService, CONSULTATION_STATES, USER_ROLES } from '../utils/videoConsultationService';
import './VideoConsultation.css';

const VideoConsultation = ({ 
  appointmentId, 
  userRole, 
  userId, 
  onConsultationEnd,
  recordingEnabled = false,
  screenSharingEnabled = true 
}) => {
  const [consultationState, setConsultationState] = useState(CONSULTATION_STATES.WAITING);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [connectionQuality, setConnectionQuality] = useState('good');
  const [waitingInfo, setWaitingInfo] = useState(null);
  const [consultationDuration, setConsultationDuration] = useState(0);
  const [error, setError] = useState(null);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const durationIntervalRef = useRef(null);

  // Initialize consultation on component mount
  useEffect(() => {
    initializeConsultation();
    
    return () => {
      cleanup();
    };
  }, []);

  // Setup video consultation service event handlers
  useEffect(() => {
    // Override service event handlers
    videoConsultationService.onLocalStreamReceived = (stream) => {
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    };

    videoConsultationService.onRemoteStreamReceived = (stream) => {
      setRemoteStream(stream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
    };

    videoConsultationService.onWaitingRoomEntered = (info) => {
      setWaitingInfo(info);
      setConsultationState(CONSULTATION_STATES.WAITING);
    };

    videoConsultationService.onDoctorJoined = () => {
      setConsultationState(CONSULTATION_STATES.CONNECTING);
      setWaitingInfo(null);
    };

    videoConsultationService.onConsultationStarted = () => {
      setConsultationState(CONSULTATION_STATES.IN_SESSION);
      startDurationTimer();
    };

    videoConsultationService.onConsultationEnded = () => {
      setConsultationState(CONSULTATION_STATES.ENDED);
      stopDurationTimer();
    };

    videoConsultationService.onChatMessageReceived = (message) => {
      setChatMessages(prev => [...prev, message]);
    };

    videoConsultationService.onConnectionLost = () => {
      setConsultationState(CONSULTATION_STATES.DISCONNECTED);
      setConnectionQuality('poor');
    };

    return () => {
      // Cleanup event handlers
      videoConsultationService.onLocalStreamReceived = null;
      videoConsultationService.onRemoteStreamReceived = null;
    };
  }, []);

  // Initialize video consultation
  const initializeConsultation = async () => {
    try {
      setError(null);
      
      const result = await videoConsultationService.initializeConsultation({
        appointmentId,
        userRole,
        userId,
        roomId: `room_${appointmentId}`,
        waitingRoomEnabled: userRole === USER_ROLES.PATIENT,
        recordingEnabled,
        screenSharingEnabled
      });

      if (result.success) {
        setConsultationState(result.state);
      }
    } catch (error) {
      setError(error.message);
      setConsultationState(CONSULTATION_STATES.FAILED);
    }
  };

  // Toggle microphone
  const handleToggleMicrophone = () => {
    const enabled = videoConsultationService.toggleMicrophone();
    setIsMicrophoneEnabled(enabled);
  };

  // Toggle camera
  const handleToggleCamera = () => {
    const enabled = videoConsultationService.toggleCamera();
    setIsCameraEnabled(enabled);
  };

  // Start/stop screen sharing
  const handleToggleScreenSharing = async () => {
    try {
      if (isScreenSharing) {
        await videoConsultationService.stopScreenSharing();
        setIsScreenSharing(false);
      } else {
        await videoConsultationService.startScreenSharing();
        setIsScreenSharing(true);
      }
    } catch (error) {
      setError(`Screen sharing error: ${error.message}`);
    }
  };

  // Start/stop recording
  const handleToggleRecording = async () => {
    try {
      if (isRecording) {
        await videoConsultationService.stopRecording();
        setIsRecording(false);
      } else {
        await videoConsultationService.startRecording();
        setIsRecording(true);
      }
    } catch (error) {
      setError(`Recording error: ${error.message}`);
    }
  };

  // Send chat message
  const handleSendMessage = () => {
    if (newMessage.trim()) {
      videoConsultationService.sendChatMessage(newMessage.trim());
      setChatMessages(prev => [...prev, {
        type: 'chat',
        message: newMessage.trim(),
        timestamp: Date.now(),
        sender: userId
      }]);
      setNewMessage('');
    }
  };

  // End consultation
  const handleEndConsultation = async () => {
    try {
      const result = await videoConsultationService.endConsultation();
      if (onConsultationEnd) {
        onConsultationEnd(result);
      }
    } catch (error) {
      setError(`End consultation error: ${error.message}`);
    }
  };

  // Start duration timer
  const startDurationTimer = () => {
    durationIntervalRef.current = setInterval(() => {
      setConsultationDuration(prev => prev + 1);
    }, 1000);
  };

  // Stop duration timer
  const stopDurationTimer = () => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
  };

  // Format duration
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  const cleanup = () => {
    stopDurationTimer();
    if (consultationState === CONSULTATION_STATES.IN_SESSION) {
      videoConsultationService.endConsultation();
    }
  };

  // Render waiting room
  const renderWaitingRoom = () => (
    <div className="waiting-room">
      <div className="waiting-content">
        <div className="waiting-animation">
          <div className="pulse-ring"></div>
          <div className="waiting-icon">🏥</div>
        </div>
        
        <h2>Waiting for Doctor</h2>
        <p>You're in the waiting room. The doctor will join shortly.</p>
        
        {waitingInfo && (
          <div className="waiting-info">
            <div className="info-item">
              <span>Position in queue:</span>
              <span className="highlight">#{waitingInfo.position}</span>
            </div>
            <div className="info-item">
              <span>Estimated wait time:</span>
              <span className="highlight">{Math.ceil(waitingInfo.estimatedWaitTime / 60)} minutes</span>
            </div>
          </div>
        )}

        <div className="waiting-video-preview">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="preview-video"
          />
          <div className="preview-controls">
            <button 
              className={`control-btn ${isMicrophoneEnabled ? 'active' : 'inactive'}`}
              onClick={handleToggleMicrophone}
            >
              🎤
            </button>
            <button 
              className={`control-btn ${isCameraEnabled ? 'active' : 'inactive'}`}
              onClick={handleToggleCamera}
            >
              📹
            </button>
          </div>
        </div>

        <div className="waiting-tips">
          <h4>While you wait:</h4>
          <ul>
            <li>Check your camera and microphone</li>
            <li>Ensure you have a stable internet connection</li>
            <li>Prepare any questions you have for the doctor</li>
            <li>Have your medical history ready if needed</li>
          </ul>
        </div>
      </div>
    </div>
  );

  // Render video consultation interface
  const renderVideoConsultation = () => (
    <div className="video-consultation">
      {/* Main video area */}
      <div className="video-area">
        <div className="remote-video-container">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="remote-video"
          />
          {!remoteStream && (
            <div className="video-placeholder">
              <div className="placeholder-icon">👨‍⚕️</div>
              <p>Waiting for doctor to join...</p>
            </div>
          )}
          
          {isRecording && (
            <div className="recording-indicator">
              <div className="recording-dot"></div>
              <span>Recording</span>
            </div>
          )}
        </div>

        <div className="local-video-container">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="local-video"
          />
          {!isCameraEnabled && (
            <div className="camera-off">
              <span>📹</span>
            </div>
          )}
        </div>

        {/* Connection quality indicator */}
        <div className={`connection-quality ${connectionQuality}`}>
          <div className="quality-bars">
            <div className="bar"></div>
            <div className="bar"></div>
            <div className="bar"></div>
          </div>
          <span>{connectionQuality}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="video-controls">
        <div className="control-group">
          <button 
            className={`control-btn ${isMicrophoneEnabled ? 'active' : 'inactive'}`}
            onClick={handleToggleMicrophone}
            title={isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone'}
          >
            {isMicrophoneEnabled ? '🎤' : '🔇'}
          </button>
          
          <button 
            className={`control-btn ${isCameraEnabled ? 'active' : 'inactive'}`}
            onClick={handleToggleCamera}
            title={isCameraEnabled ? 'Turn off camera' : 'Turn on camera'}
          >
            {isCameraEnabled ? '📹' : '📷'}
          </button>

          {screenSharingEnabled && (
            <button 
              className={`control-btn ${isScreenSharing ? 'active' : ''}`}
              onClick={handleToggleScreenSharing}
              title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
            >
              🖥️
            </button>
          )}

          {recordingEnabled && userRole === USER_ROLES.DOCTOR && (
            <button 
              className={`control-btn ${isRecording ? 'recording' : ''}`}
              onClick={handleToggleRecording}
              title={isRecording ? 'Stop recording' : 'Start recording'}
            >
              ⏺️
            </button>
          )}

          <button 
            className={`control-btn ${showChat ? 'active' : ''}`}
            onClick={() => setShowChat(!showChat)}
            title="Toggle chat"
          >
            💬
          </button>
        </div>

        <div className="consultation-info">
          <div className="duration">
            {formatDuration(consultationDuration)}
          </div>
        </div>

        <div className="end-call-group">
          <button 
            className="end-call-btn"
            onClick={handleEndConsultation}
            title="End consultation"
          >
            📞
          </button>
        </div>
      </div>

      {/* Chat sidebar */}
      {showChat && (
        <div className="chat-sidebar">
          <div className="chat-header">
            <h4>Chat</h4>
            <button 
              className="close-chat"
              onClick={() => setShowChat(false)}
            >
              ×
            </button>
          </div>
          
          <div className="chat-messages">
            {chatMessages.map((message, index) => (
              <div 
                key={index}
                className={`chat-message ${message.sender === userId ? 'own' : 'other'}`}
              >
                <div className="message-content">
                  {message.message}
                </div>
                <div className="message-time">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>

          <div className="chat-input">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message..."
            />
            <button 
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Render connection/error states
  const renderConnectionState = () => {
    switch (consultationState) {
      case CONSULTATION_STATES.CONNECTING:
        return (
          <div className="connection-state">
            <div className="loading-spinner"></div>
            <h3>Connecting...</h3>
            <p>Establishing secure connection with the doctor</p>
          </div>
        );
      
      case CONSULTATION_STATES.DISCONNECTED:
        return (
          <div className="connection-state error">
            <div className="error-icon">⚠️</div>
            <h3>Connection Lost</h3>
            <p>Attempting to reconnect...</p>
            <button className="retry-btn" onClick={initializeConsultation}>
              Retry Connection
            </button>
          </div>
        );

      case CONSULTATION_STATES.FAILED:
        return (
          <div className="connection-state error">
            <div className="error-icon">❌</div>
            <h3>Connection Failed</h3>
            <p>{error || 'Unable to establish video connection'}</p>
            <button className="retry-btn" onClick={initializeConsultation}>
              Try Again
            </button>
          </div>
        );

      case CONSULTATION_STATES.ENDED:
        return (
          <div className="connection-state success">
            <div className="success-icon">✅</div>
            <h3>Consultation Ended</h3>
            <p>Thank you for using our video consultation service</p>
            <div className="session-summary">
              <p>Duration: {formatDuration(consultationDuration)}</p>
              {chatMessages.length > 0 && (
                <p>Messages exchanged: {chatMessages.length}</p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="video-consultation-container">
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      {consultationState === CONSULTATION_STATES.WAITING && renderWaitingRoom()}
      {consultationState === CONSULTATION_STATES.IN_SESSION && renderVideoConsultation()}
      {[CONSULTATION_STATES.CONNECTING, CONSULTATION_STATES.DISCONNECTED, CONSULTATION_STATES.FAILED, CONSULTATION_STATES.ENDED].includes(consultationState) && renderConnectionState()}
    </div>
  );
};

export default VideoConsultation;