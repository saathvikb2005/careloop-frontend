/**
 * Video Consultation System for Healthcare Platform
 * WebRTC-based video calling with waiting rooms, screen sharing,
 * consultation recording, and seamless appointment integration
 */

// Video consultation states and types
const CONSULTATION_STATES = {
  WAITING: 'waiting',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  IN_SESSION: 'in_session',
  ENDED: 'ended',
  FAILED: 'failed',
  DISCONNECTED: 'disconnected'
};

const USER_ROLES = {
  DOCTOR: 'doctor',
  PATIENT: 'patient',
  ADMIN: 'admin'
};

const MEDIA_CONSTRAINTS = {
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    frameRate: { ideal: 30 }
  },
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true
  }
};

class VideoConsultationService {
  constructor() {
    this.localStream = null;
    this.remoteStream = null;
    this.peerConnection = null;
    this.dataChannel = null;
    this.isRecording = false;
    this.recordingData = [];
    this.mediaRecorder = null;
    this.consultationState = CONSULTATION_STATES.WAITING;
    this.participants = new Map();
    this.chatMessages = [];
    this.screenSharing = false;
    this.originalStream = null;
    
    // Mock signaling server - replace with real WebSocket in production
    this.signalingService = {
      send: (message) => this.handleSignalingMessage(message),
      onMessage: null
    };
    
    this.setupEventHandlers();
  }

  // Initialize video consultation
  async initializeConsultation(consultationData) {
    try {
      const {
        appointmentId,
        userRole,
        userId,
        roomId,
        waitingRoomEnabled = true,
        recordingEnabled = false,
        screenSharingEnabled = true
      } = consultationData;

      console.log('Initializing video consultation:', consultationData);

      // Setup peer connection
      await this.setupPeerConnection();
      
      // Get user media
      await this.getUserMedia();
      
      // Setup data channel for chat and file sharing
      this.setupDataChannel();
      
      // Enter waiting room or direct connection
      if (waitingRoomEnabled && userRole === USER_ROLES.PATIENT) {
        this.consultationState = CONSULTATION_STATES.WAITING;
        await this.enterWaitingRoom(roomId, userId);
      } else {
        this.consultationState = CONSULTATION_STATES.CONNECTING;
        await this.joinConsultation(roomId, userId);
      }

      return {
        success: true,
        consultationId: roomId,
        state: this.consultationState,
        recordingEnabled,
        screenSharingEnabled
      };
    } catch (error) {
      console.error('Failed to initialize video consultation:', error);
      this.consultationState = CONSULTATION_STATES.FAILED;
      throw new Error(`Video consultation initialization failed: ${error.message}`);
    }
  }

  // Setup WebRTC peer connection
  async setupPeerConnection() {
    try {
      // ICE servers configuration (STUN/TURN servers)
      const iceServers = [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        // Add TURN servers for production
        // { 
        //   urls: 'turn:your-turn-server.com:3478',
        //   username: 'your-username',
        //   credential: 'your-password'
        // }
      ];

      this.peerConnection = new RTCPeerConnection({ iceServers });

      // Handle ICE candidates
      this.peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          this.signalingService.send({
            type: 'ice-candidate',
            candidate: event.candidate
          });
        }
      };

      // Handle remote stream
      this.peerConnection.ontrack = (event) => {
        console.log('Received remote stream');
        this.remoteStream = event.streams[0];
        this.onRemoteStreamReceived(this.remoteStream);
      };

      // Handle connection state changes
      this.peerConnection.onconnectionstatechange = () => {
        console.log('Connection state:', this.peerConnection.connectionState);
        this.handleConnectionStateChange(this.peerConnection.connectionState);
      };

      console.log('Peer connection setup complete');
    } catch (error) {
      console.error('Failed to setup peer connection:', error);
      throw new Error(`Peer connection setup failed: ${error.message}`);
    }
  }

  // Get user media (camera and microphone)
  async getUserMedia(constraints = MEDIA_CONSTRAINTS) {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      
      // Add local stream to peer connection
      if (this.peerConnection) {
        this.localStream.getTracks().forEach(track => {
          this.peerConnection.addTrack(track, this.localStream);
        });
      }

      console.log('User media obtained successfully');
      this.onLocalStreamReceived(this.localStream);
      return this.localStream;
    } catch (error) {
      console.error('Failed to get user media:', error);
      throw new Error(`Camera/microphone access failed: ${error.message}`);
    }
  }

  // Setup data channel for chat and file sharing
  setupDataChannel() {
    try {
      this.dataChannel = this.peerConnection.createDataChannel('consultation-data', {
        ordered: true
      });

      this.dataChannel.onopen = () => {
        console.log('Data channel opened');
      };

      this.dataChannel.onmessage = (event) => {
        this.handleDataChannelMessage(JSON.parse(event.data));
      };

      this.dataChannel.onerror = (error) => {
        console.error('Data channel error:', error);
      };

      // Handle incoming data channel
      this.peerConnection.ondatachannel = (event) => {
        const channel = event.channel;
        channel.onmessage = (event) => {
          this.handleDataChannelMessage(JSON.parse(event.data));
        };
      };
    } catch (error) {
      console.error('Failed to setup data channel:', error);
    }
  }

  // Enter waiting room
  async enterWaitingRoom(roomId, userId) {
    try {
      console.log(`Patient ${userId} entering waiting room for ${roomId}`);
      
      // Mock waiting room logic
      this.consultationState = CONSULTATION_STATES.WAITING;
      
      // Simulate waiting room queue
      const waitingTime = this.calculateWaitingTime(roomId);
      
      // Notify about waiting status
      this.onWaitingRoomEntered({
        roomId,
        userId,
        estimatedWaitTime: waitingTime,
        position: Math.floor(Math.random() * 3) + 1
      });

      // Simulate doctor joining after random delay
      setTimeout(() => {
        this.onDoctorJoined();
      }, Math.random() * 10000 + 5000); // 5-15 seconds

      return {
        success: true,
        waitingTime,
        roomId
      };
    } catch (error) {
      console.error('Failed to enter waiting room:', error);
      throw new Error(`Waiting room entry failed: ${error.message}`);
    }
  }

  // Join consultation (bypass waiting room)
  async joinConsultation(roomId, userId) {
    try {
      console.log(`User ${userId} joining consultation ${roomId}`);
      
      this.consultationState = CONSULTATION_STATES.CONNECTING;
      
      // Create offer if doctor, wait for offer if patient
      if (this.userRole === USER_ROLES.DOCTOR) {
        await this.createOffer();
      }

      return {
        success: true,
        roomId,
        state: this.consultationState
      };
    } catch (error) {
      console.error('Failed to join consultation:', error);
      throw new Error(`Consultation join failed: ${error.message}`);
    }
  }

  // Create WebRTC offer
  async createOffer() {
    try {
      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);
      
      this.signalingService.send({
        type: 'offer',
        offer: offer
      });

      console.log('Offer created and sent');
    } catch (error) {
      console.error('Failed to create offer:', error);
      throw new Error(`Offer creation failed: ${error.message}`);
    }
  }

  // Handle WebRTC answer
  async handleAnswer(answer) {
    try {
      await this.peerConnection.setRemoteDescription(answer);
      console.log('Answer handled successfully');
    } catch (error) {
      console.error('Failed to handle answer:', error);
    }
  }

  // Handle WebRTC offer
  async handleOffer(offer) {
    try {
      await this.peerConnection.setRemoteDescription(offer);
      
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);
      
      this.signalingService.send({
        type: 'answer',
        answer: answer
      });

      console.log('Offer handled and answer sent');
    } catch (error) {
      console.error('Failed to handle offer:', error);
    }
  }

  // Screen sharing functionality
  async startScreenSharing() {
    try {
      if (this.screenSharing) {
        throw new Error('Screen sharing already active');
      }

      // Store original stream
      this.originalStream = this.localStream;

      // Get screen share stream
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: true
      });

      // Replace video track with screen share
      const videoTrack = screenStream.getVideoTracks()[0];
      const sender = this.peerConnection.getSenders().find(s => 
        s.track && s.track.kind === 'video'
      );

      if (sender) {
        await sender.replaceTrack(videoTrack);
      }

      // Handle screen share end
      videoTrack.onended = () => {
        this.stopScreenSharing();
      };

      this.screenSharing = true;
      this.localStream = screenStream;

      console.log('Screen sharing started');
      this.onScreenSharingStarted();

      return {
        success: true,
        stream: screenStream
      };
    } catch (error) {
      console.error('Failed to start screen sharing:', error);
      throw new Error(`Screen sharing failed: ${error.message}`);
    }
  }

  // Stop screen sharing
  async stopScreenSharing() {
    try {
      if (!this.screenSharing || !this.originalStream) {
        return;
      }

      // Stop screen share tracks
      this.localStream.getTracks().forEach(track => track.stop());

      // Replace with original camera stream
      const videoTrack = this.originalStream.getVideoTracks()[0];
      const sender = this.peerConnection.getSenders().find(s => 
        s.track && s.track.kind === 'video'
      );

      if (sender && videoTrack) {
        await sender.replaceTrack(videoTrack);
      }

      this.localStream = this.originalStream;
      this.originalStream = null;
      this.screenSharing = false;

      console.log('Screen sharing stopped');
      this.onScreenSharingStopped();

      return {
        success: true
      };
    } catch (error) {
      console.error('Failed to stop screen sharing:', error);
      throw new Error(`Stop screen sharing failed: ${error.message}`);
    }
  }

  // Start consultation recording
  async startRecording() {
    try {
      if (this.isRecording) {
        throw new Error('Recording already in progress');
      }

      // Create combined stream for recording
      const combinedStream = new MediaStream();
      
      // Add local tracks
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => {
          combinedStream.addTrack(track);
        });
      }

      // Add remote tracks
      if (this.remoteStream) {
        this.remoteStream.getTracks().forEach(track => {
          combinedStream.addTrack(track);
        });
      }

      // Setup media recorder
      this.mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp9,opus'
      });

      this.recordingData = [];

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordingData.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this.handleRecordingComplete();
      };

      // Start recording
      this.mediaRecorder.start(1000); // Collect data every second
      this.isRecording = true;

      console.log('Consultation recording started');
      this.onRecordingStarted();

      return {
        success: true,
        recordingId: 'rec_' + Math.random().toString(36).substr(2, 9)
      };
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw new Error(`Recording start failed: ${error.message}`);
    }
  }

  // Stop consultation recording
  async stopRecording() {
    try {
      if (!this.isRecording || !this.mediaRecorder) {
        throw new Error('No active recording');
      }

      this.mediaRecorder.stop();
      this.isRecording = false;

      console.log('Consultation recording stopped');
      return {
        success: true
      };
    } catch (error) {
      console.error('Failed to stop recording:', error);
      throw new Error(`Recording stop failed: ${error.message}`);
    }
  }

  // Send chat message
  sendChatMessage(message) {
    try {
      if (!this.dataChannel || this.dataChannel.readyState !== 'open') {
        throw new Error('Data channel not available');
      }

      const chatMessage = {
        type: 'chat',
        message,
        timestamp: Date.now(),
        sender: this.userId
      };

      this.dataChannel.send(JSON.stringify(chatMessage));
      this.chatMessages.push(chatMessage);

      console.log('Chat message sent:', message);
    } catch (error) {
      console.error('Failed to send chat message:', error);
    }
  }

  // Toggle microphone
  toggleMicrophone() {
    try {
      if (!this.localStream) return false;

      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        console.log('Microphone:', audioTrack.enabled ? 'enabled' : 'disabled');
        return audioTrack.enabled;
      }
      return false;
    } catch (error) {
      console.error('Failed to toggle microphone:', error);
      return false;
    }
  }

  // Toggle camera
  toggleCamera() {
    try {
      if (!this.localStream) return false;

      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        console.log('Camera:', videoTrack.enabled ? 'enabled' : 'disabled');
        return videoTrack.enabled;
      }
      return false;
    } catch (error) {
      console.error('Failed to toggle camera:', error);
      return false;
    }
  }

  // End consultation
  async endConsultation() {
    try {
      // Stop recording if active
      if (this.isRecording) {
        await this.stopRecording();
      }

      // Stop screen sharing if active
      if (this.screenSharing) {
        await this.stopScreenSharing();
      }

      // Close data channel
      if (this.dataChannel) {
        this.dataChannel.close();
      }

      // Close peer connection
      if (this.peerConnection) {
        this.peerConnection.close();
      }

      // Stop local stream
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => track.stop());
      }

      this.consultationState = CONSULTATION_STATES.ENDED;
      console.log('Consultation ended');

      this.onConsultationEnded();

      return {
        success: true,
        duration: this.getConsultationDuration(),
        chatMessages: this.chatMessages
      };
    } catch (error) {
      console.error('Failed to end consultation:', error);
      throw new Error(`Consultation end failed: ${error.message}`);
    }
  }

  // Event handlers (to be overridden by UI components)
  onLocalStreamReceived(stream) {
    console.log('Local stream received');
  }

  onRemoteStreamReceived(stream) {
    console.log('Remote stream received');
  }

  onWaitingRoomEntered(data) {
    console.log('Entered waiting room:', data);
  }

  onDoctorJoined() {
    console.log('Doctor joined the consultation');
    this.consultationState = CONSULTATION_STATES.CONNECTING;
  }

  onConsultationStarted() {
    console.log('Consultation started');
    this.consultationState = CONSULTATION_STATES.IN_SESSION;
  }

  onConsultationEnded() {
    console.log('Consultation ended');
  }

  onRecordingStarted() {
    console.log('Recording started');
  }

  onRecordingStopped() {
    console.log('Recording stopped');
  }

  onScreenSharingStarted() {
    console.log('Screen sharing started');
  }

  onScreenSharingStopped() {
    console.log('Screen sharing stopped');
  }

  onConnectionLost() {
    console.log('Connection lost - attempting reconnection');
    this.consultationState = CONSULTATION_STATES.DISCONNECTED;
  }

  // Helper methods
  calculateWaitingTime(roomId) {
    // Mock calculation - in production, this would be based on doctor's schedule
    return Math.floor(Math.random() * 300) + 60; // 1-6 minutes
  }

  getConsultationDuration() {
    // Mock duration calculation
    return Math.floor(Math.random() * 1800) + 600; // 10-40 minutes
  }

  handleConnectionStateChange(state) {
    switch (state) {
      case 'connected':
        this.onConsultationStarted();
        break;
      case 'disconnected':
      case 'failed':
        this.onConnectionLost();
        break;
    }
  }

  handleDataChannelMessage(message) {
    switch (message.type) {
      case 'chat':
        this.chatMessages.push(message);
        this.onChatMessageReceived(message);
        break;
      case 'file':
        this.onFileReceived(message);
        break;
    }
  }

  handleRecordingComplete() {
    const blob = new Blob(this.recordingData, { type: 'video/webm' });
    this.onRecordingComplete(blob);
  }

  onChatMessageReceived(message) {
    console.log('Chat message received:', message);
  }

  onFileReceived(file) {
    console.log('File received:', file);
  }

  onRecordingComplete(blob) {
    console.log('Recording complete, blob size:', blob.size);
    // In production, upload to cloud storage
  }

  // Mock signaling message handler
  handleSignalingMessage(message) {
    // In production, this would be handled by a real signaling server
    console.log('Signaling message:', message);
    
    // Simulate network delay
    setTimeout(() => {
      switch (message.type) {
        case 'offer':
          this.handleOffer(message.offer);
          break;
        case 'answer':
          this.handleAnswer(message.answer);
          break;
        case 'ice-candidate':
          if (this.peerConnection) {
            this.peerConnection.addIceCandidate(message.candidate);
          }
          break;
      }
    }, 100 + Math.random() * 200);
  }

  setupEventHandlers() {
    // Setup global event handlers
    console.log('Video consultation service event handlers initialized');
  }
}

// Export singleton instance and constants
export const videoConsultationService = new VideoConsultationService();
export { CONSULTATION_STATES, USER_ROLES, MEDIA_CONSTRAINTS };