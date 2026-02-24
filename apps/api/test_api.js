const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const jwt = require('jsonwebtoken');

// Assuming JWT_SECRET="your-secret-key" is default or similar
const token = jwt.sign({ sub: 'cmltkt8k7000010n81or7e1rs', email: 'sasindu@gmail.com' }, process.env.JWT_SECRET || 'your-secret-key');

fetch('http://localhost:3000/api/v1/itineraries', {
  headers: { Authorization: `Bearer ${token}` }
})
.then(r => r.json())
.then(console.log)
.catch(console.error);
