class DeviceManager {
  constructor() {
    this.connectedDevices = [];
    this.isBluetoothAvailable = 'bluetooth' in navigator;
  }

  // Check if Web Bluetooth is supported
  checkBluetoothSupport() {
    return this.isBluetoothAvailable;
  }

  // Connect to Bluetooth Heart Rate Monitor
  async connectHeartRateMonitor() {
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }],
        optionalServices: ['battery_service']
      });

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService('heart_rate');
      const characteristic = await service.getCharacteristic('heart_rate_measurement');

      // Listen for heart rate changes
      await characteristic.startNotifications();
      
      return {
        device,
        characteristic,
        type: 'heart_rate'
      };
    } catch (error) {
      console.error('Error connecting to heart rate monitor:', error);
      throw error;
    }
  }

  // Connect to Bluetooth Blood Pressure Monitor
  async connectBloodPressureMonitor() {
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['blood_pressure'] }],
      });

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService('blood_pressure');
      const characteristic = await service.getCharacteristic('blood_pressure_measurement');

      await characteristic.startNotifications();
      
      return {
        device,
        characteristic,
        type: 'blood_pressure'
      };
    } catch (error) {
      console.error('Error connecting to blood pressure monitor:', error);
      throw error;
    }
  }

  // Connect to Bluetooth Glucose Meter
  async connectGlucoseMeter() {
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['glucose'] }],
      });

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService('glucose');
      const characteristic = await service.getCharacteristic('glucose_measurement');

      await characteristic.startNotifications();
      
      return {
        device,
        characteristic,
        type: 'glucose'
      };
    } catch (error) {
      console.error('Error connecting to glucose meter:', error);
      throw error;
    }
  }

  // Connect to Pulse Oximeter
  async connectPulseOximeter() {
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['pulse_oximeter'] }],
      });

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService('pulse_oximeter');
      const characteristic = await service.getCharacteristic('plx_continuous_measurement');

      await characteristic.startNotifications();
      
      return {
        device,
        characteristic,
        type: 'oxygen'
      };
    } catch (error) {
      console.error('Error connecting to pulse oximeter:', error);
      throw error;
    }
  }

  // Parse Heart Rate Data
  parseHeartRate(value) {
    const flags = value.getUint8(0);
    const rate16Bits = flags & 0x1;
    let heartRate;
    
    if (rate16Bits) {
      heartRate = value.getUint16(1, true);
    } else {
      heartRate = value.getUint8(1);
    }
    
    return heartRate;
  }

  // Parse Blood Pressure Data
  parseBloodPressure(value) {
    const systolic = value.getUint16(1, true);
    const diastolic = value.getUint16(3, true);
    const meanArterialPressure = value.getUint16(5, true);
    
    return { systolic, diastolic, meanArterialPressure };
  }

  // Parse Glucose Data
  parseGlucose(value) {
    const glucose = value.getUint16(3, true);
    const type = value.getUint8(1);
    const unit = (value.getUint8(0) & 0x04) ? 'mmol/L' : 'mg/dL';
    
    return { glucose, type, unit };
  }

  // Parse Oxygen Saturation Data
  parseOxygen(value) {
    const spo2 = value.getUint16(1, true) / 10;
    const pulseRate = value.getUint16(3, true) / 10;
    
    return { spo2, pulseRate };
  }

  // Connect to Apple Health (iOS only)
  async connectAppleHealth() {
    // This requires native iOS integration via Capacitor/React Native
    // For web, we can provide instructions to use the Health app
    return {
      type: 'apple_health',
      status: 'instructions_provided',
      message: 'Please enable Health app data sharing in iOS Settings'
    };
  }

  // Connect to Google Fit
  async connectGoogleFit() {
    try {
      // Google Fit API integration
      const CLIENT_ID = process.env.REACT_APP_GOOGLE_FIT_CLIENT_ID;
      const SCOPES = [
        'https://www.googleapis.com/auth/fitness.activity.read',
        'https://www.googleapis.com/auth/fitness.blood_glucose.read',
        'https://www.googleapis.com/auth/fitness.blood_pressure.read',
        'https://www.googleapis.com/auth/fitness.body.read',
        'https://www.googleapis.com/auth/fitness.heart_rate.read'
      ];

      // Initialize Google API client
      await window.gapi.load('client:auth2', async () => {
        await window.gapi.client.init({
          clientId: CLIENT_ID,
          scope: SCOPES.join(' ')
        });

        const authInstance = window.gapi.auth2.getAuthInstance();
        await authInstance.signIn();

        return {
          type: 'google_fit',
          status: 'connected',
          authInstance
        };
      });
    } catch (error) {
      console.error('Error connecting to Google Fit:', error);
      throw error;
    }
  }

  // Fetch data from Google Fit
  async fetchGoogleFitData(dataType, startTime, endTime) {
    try {
      const response = await window.gapi.client.fitness.users.dataSources.datasets.get({
        userId: 'me',
        dataSourceId: dataType,
        datasetId: `${startTime}-${endTime}`
      });

      return response.result;
    } catch (error) {
      console.error('Error fetching Google Fit data:', error);
      throw error;
    }
  }

  // Disconnect device
  async disconnectDevice(device) {
    if (device && device.gatt && device.gatt.connected) {
      device.gatt.disconnect();
    }
  }

  // Save connected device info
  saveDeviceInfo(deviceInfo) {
    const devices = JSON.parse(localStorage.getItem('connectedDevices') || '[]');
    devices.push(deviceInfo);
    localStorage.setItem('connectedDevices', JSON.stringify(devices));
  }

  // Get saved devices
  getSavedDevices() {
    return JSON.parse(localStorage.getItem('connectedDevices') || '[]');
  }
}

export default new DeviceManager();
