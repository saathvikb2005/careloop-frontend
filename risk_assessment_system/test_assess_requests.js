const http = require('http');

const options = {
  hostname: '127.0.0.1',
  port: 8000,
  path: '/assess-risk?create_alert=false',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const tests = [
  {
    name: 'Valid payload',
    body: { patient: { patient_id: 'P001', age: 45, diabetes: false, hypertension: false, heart_disease: false, respiratory_disease: false }, vitals: [{ timestamp: '2026-01-10T08:00:00', sbp: 120, dbp: 80, hr: 75, spo2: 98, sugar: 100 }] }
  },
  {
    name: 'Missing patient',
    body: { vitals: [{ timestamp: '2026-01-10T08:00:00', sbp: 120, dbp: 80, hr: 75, spo2: 98, sugar: 100 }] }
  },
  {
    name: 'Patient missing patient_id',
    body: { patient: { age: 45, diabetes: false, hypertension: false, heart_disease: false, respiratory_disease: false }, vitals: [{ timestamp: '2026-01-10T08:00:00', sbp: 120, dbp: 80, hr: 75, spo2: 98, sugar: 100 }] }
  },
  {
    name: 'Empty vitals',
    body: { patient: { patient_id: 'P001', age: 45 }, vitals: [] }
  },
  {
    name: 'Bad timestamp',
    body: { patient: { patient_id: 'P001', age: 45 }, vitals: [{ timestamp: 'not-a-date', sbp: 120, dbp: 80, hr: 75, spo2: 98, sugar: 100 }] }
  },
  {
    name: 'Out of range sbp',
    body: { patient: { patient_id: 'P001', age: 45 }, vitals: [{ timestamp: '2026-01-10T08:00:00', sbp: 30, dbp: 20, hr: 75, spo2: 98, sugar: 100 }] }
  },
  {
    name: 'Non-numeric sbp',
    body: { patient: { patient_id: 'P001', age: 45 }, vitals: [{ timestamp: '2026-01-10T08:00:00', sbp: 'one-twenty', dbp: 80, hr: 75, spo2: 98, sugar: 100 }] }
  }
];

function postTest(test) {
  return new Promise((resolve) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        resolve({ name: test.name, status: res.statusCode, body: data });
      });
    });

    req.on('error', (err) => {
      resolve({ name: test.name, error: err.message });
    });

    req.write(JSON.stringify(test.body));
    req.end();
  });
}

(async function run() {
  for (const t of tests) {
    console.log('== Test:', t.name, '==');
    console.log('Request body:', JSON.stringify(t.body));
    const res = await postTest(t);
    if (res.error) {
      console.log('ERROR:', res.error);
    } else {
      console.log('Status:', res.status);
      try { console.log('Body:', JSON.parse(res.body)); } catch(e){ console.log('Body raw:', res.body); }
    }
    console.log('\n');
  }
})();
