// Simple test to verify Supabase connection
// Run this with: node test-connection.js

require('dotenv').config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('Testing Supabase connection...');
console.log('URL:', url ? 'Set' : 'NOT SET');
console.log('Key:', key ? 'Set' : 'NOT SET');

if (!url || !key || url.includes('your_') || key.includes('your_')) {
  console.log('❌ FAILED: Environment variables not configured');
  console.log('Please update your .env.local file with real Supabase credentials');
  process.exit(1);
}

const supabase = createClient(url, key);

async function testConnection() {
  try {
    const { data, error } = await supabase.from('profiles').select('count');
    
    if (error) {
      console.log('❌ FAILED: Database error:', error.message);
      console.log('Please run the SQL migrations in Supabase SQL Editor');
    } else {
      console.log('✅ SUCCESS: Supabase connection working!');
      console.log('Your login should work now.');
    }
  } catch (err) {
    console.log('❌ FAILED: Connection error:', err.message);
  }
}

testConnection();
