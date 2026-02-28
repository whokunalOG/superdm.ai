#!/usr/bin/env node

// Check if your Supabase setup is working
// Run with: node check-setup.js

const fs = require('fs');
const path = require('path');

console.log('🔍 Checking SuperDM Setup...\n');

// Check if .env.local exists
const envPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env.local file not found');
  console.log('Please copy .env.local.example to .env.local');
  process.exit(1);
}

// Read environment variables
require('dotenv').config({ path: '.env.local' });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const encryptionKey = process.env.TOKEN_ENCRYPTION_KEY;

console.log('📋 Environment Variables Check:');
console.log('✅ .env.local file exists');

// Check URL
if (!url) {
  console.log('❌ NEXT_PUBLIC_SUPABASE_URL not set');
} else if (url.includes('your_')) {
  console.log('❌ NEXT_PUBLIC_SUPABASE_URL has placeholder value');
} else if (!url.includes('supabase.co')) {
  console.log('⚠️  NEXT_PUBLIC_SUPABASE_URL might be incorrect');
} else {
  console.log('✅ NEXT_PUBLIC_SUPABASE_URL looks good');
}

// Check Anon Key
if (!key) {
  console.log('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY not set');
} else if (key.includes('your_')) {
  console.log('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY has placeholder value');
} else if (key.length < 50) {
  console.log('⚠️  NEXT_PUBLIC_SUPABASE_ANON_KEY might be too short');
} else {
  console.log('✅ NEXT_PUBLIC_SUPABASE_ANON_KEY looks good');
}

// Check Service Key
if (!serviceKey) {
  console.log('❌ SUPABASE_SERVICE_ROLE_KEY not set');
} else if (serviceKey.includes('your_')) {
  console.log('❌ SUPABASE_SERVICE_ROLE_KEY has placeholder value');
} else {
  console.log('✅ SUPABASE_SERVICE_ROLE_KEY looks good');
}

// Check Encryption Key
if (!encryptionKey) {
  console.log('❌ TOKEN_ENCRYPTION_KEY not set');
} else if (encryptionKey.includes('your_')) {
  console.log('❌ TOKEN_ENCRYPTION_KEY has placeholder value');
} else if (encryptionKey.length < 32) {
  console.log('⚠️  TOKEN_ENCRYPTION_KEY should be at least 32 characters');
} else {
  console.log('✅ TOKEN_ENCRYPTION_KEY looks good');
}

console.log('\n🔧 Next Steps:');
console.log('1. Fix any ❌ issues above');
console.log('2. Run database migrations in Supabase SQL Editor');
console.log('3. Restart: npm run dev');
console.log('4. Test sign up at http://localhost:3000');

// Test Supabase connection if all vars look good
if (url && key && !url.includes('your_') && !key.includes('your_')) {
  console.log('\n🧪 Testing Supabase connection...');
  
  try {
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(url, key);
    
    supabase.from('profiles').select('count').then(({ data, error }) => {
      if (error) {
        console.log('❌ Supabase connection failed:', error.message);
        console.log('💡 Did you run the database migrations?');
      } else {
        console.log('✅ Supabase connection working!');
        console.log('🎉 Your sign up should work now!');
      }
    });
  } catch (err) {
    console.log('❌ Cannot test Supabase connection:', err.message);
  }
}
