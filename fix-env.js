#!/usr/bin/env node

// Fix your .env.local file
// Run with: node fix-env.js

const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing .env.local file...\n');

const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

// Replace the encryption key
const newKey = 'gpMSkU32ohrxDUatlemBxZy3eFJxj5IjhoXi5LRThOE=';
const updatedContent = envContent.replace(
  /TOKEN_ENCRYPTION_KEY=.*/,
  `TOKEN_ENCRYPTION_KEY=${newKey}`
);

fs.writeFileSync(envPath, updatedContent);
console.log('✅ Updated TOKEN_ENCRYPTION_KEY');

console.log('\n🎯 Next Steps:');
console.log('1. Go to your Supabase project dashboard');
console.log('2. Click "SQL Editor"');
console.log('3. Run these two files in order:');
console.log('   - supabase/migrations/001_initial_schema.sql');
console.log('   - supabase/migrations/002_subscriptions_schema.sql');
console.log('4. Restart: npm run dev');
console.log('5. Test sign up at http://localhost:3000');

console.log('\n✅ Your environment file is now configured!');
console.log('🚀 Just run the database migrations and you\'re ready!');
