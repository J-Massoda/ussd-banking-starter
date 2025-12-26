require('dotenv').config();

const express = require('express');
const app = express();
const storage = require('./storage');

app.use(express.urlencoded({ extended: true }));

function formatCurrency(n) {
  return `KES ${Number(n).toFixed(2)}`;
}

// USSD endpoint for Africa's Talking (uses file-backed storage)
app.post('/ussd', (req, res) => {
  const { sessionId, serviceCode, phoneNumber, text } = req.body;
  const userInput = text || '';
  const parts = userInput.split('*');

  let response = '';

  const first = parts[0];
  const account = storage.getOrCreateAccount(phoneNumber);

  if (userInput === '') {
    response = 'CON Welcome to Demo Bank\n1. Check balance\n2. Transfer\n3. Mini statement\n4. Exit';
  } else if (first === '1') {
    if (parts.length === 1) {
      response = 'CON Enter your PIN to view balance';
    } else {
      const pin = parts[1];
      if (pin === account.pin) {
        response = `END Your balance is ${formatCurrency(account.balance)}`;
      } else {
        response = 'END Invalid PIN';
      }
    }
  } else if (first === '2') {
    if (parts.length === 1) {
      response = 'CON Enter beneficiary phone number (e.g. +2547...)';
    } else if (parts.length === 2) {
      response = 'CON Enter amount to transfer';
    } else if (parts.length === 3) {
      const beneficiary = parts[1];
      const amount = parseFloat(parts[2]);
      if (isNaN(amount) || amount <= 0) {
        response = 'END Invalid amount';
      } else if (amount > account.balance) {
        response = 'END Insufficient funds';
      } else {
        response = `CON Confirm transfer of ${formatCurrency(amount)} to ${beneficiary}\n1. Confirm\n2. Cancel`;
      }
    } else if (parts.length === 4) {
      const beneficiary = parts[1];
      const amount = parseFloat(parts[2]);
      const choice = parts[3];
      if (choice === '1') {
        const benAcc = storage.getOrCreateAccount(beneficiary);
        account.balance -= amount;
        benAcc.balance += amount;
        const tx = { type: 'debit', amount, to: beneficiary, date: new Date().toISOString() };
        account.transactions.unshift(tx);
        benAcc.transactions.unshift({ type: 'credit', amount, from: phoneNumber, date: new Date().toISOString() });
        storage.saveAccount(phoneNumber, account);
        storage.saveAccount(beneficiary, benAcc);
        response = `END Transfer successful. New balance: ${formatCurrency(account.balance)}`;
      } else {
        response = 'END Transfer cancelled';
      }
    }
  } else if (first === '3') {
    const items = account.transactions.slice(0, 5).map((t, i) => `${i + 1}. ${t.type} ${formatCurrency(t.amount)}`);
    const body = items.length ? items.join('\n') : 'No recent transactions';
    response = `END Mini statement:\n${body}`;
  } else if (first === '4') {
    response = 'END Thank you for using Demo Bank';
  } else {
    response = 'END Invalid option';
  }

  res.set('Content-Type', 'text/plain');
  res.send(response);
});

app.get('/', (req, res) => {
  res.send('Banking USSD Backend is running 🚀');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
