const axios = require('axios');

const URL = process.env.URL || 'http://localhost:3000/ussd';

async function post(body) {
  const params = new URLSearchParams();
  for (const k in body) params.append(k, body[k]);
  const res = await axios.post(URL, params.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  return res.data;
}

async function run() {
  console.log('Starting USSD test against', URL);

  // Start session
  console.log('\n--- Session start (menu) ---');
  console.log(await post({ sessionId: '1', serviceCode: '*123#', phoneNumber: '+254700000000', text: '' }));

  // Check balance -> enter PIN
  console.log('\n--- Check balance (enter PIN) ---');
  console.log(await post({ sessionId: '1', serviceCode: '*123#', phoneNumber: '+254700000000', text: '1' }));
  console.log(await post({ sessionId: '1', serviceCode: '*123#', phoneNumber: '+254700000000', text: '1*1234' }));

  // Transfer flow: beneficiary, amount, confirm
  console.log('\n--- Transfer flow ---');
  console.log(await post({ sessionId: '2', serviceCode: '*123#', phoneNumber: '+254700000000', text: '' }));
  console.log(await post({ sessionId: '2', serviceCode: '*123#', phoneNumber: '+254700000000', text: '2' }));
  console.log(await post({ sessionId: '2', serviceCode: '*123#', phoneNumber: '+254700000000', text: '2*+254711111111' }));
  console.log(await post({ sessionId: '2', serviceCode: '*123#', phoneNumber: '+254700000000', text: '2*+254711111111*100' }));
  console.log(await post({ sessionId: '2', serviceCode: '*123#', phoneNumber: '+254700000000', text: '2*+254711111111*100*1' }));

  // Mini statement
  console.log('\n--- Mini statement ---');
  console.log(await post({ sessionId: '3', serviceCode: '*123#', phoneNumber: '+254700000000', text: '3' }));
}

run().catch((err) => {
  console.error('Test failed:', err.response ? err.response.data : err.message);
  process.exit(1);
});
