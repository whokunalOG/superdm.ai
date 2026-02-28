#!/usr/bin/env node

// One-click setup script for SuperDM
// Run with: node setup.js

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 SuperDM Quick Setup\n');

// Check if .env.local exists
const envPath = path.join(__dirname, '.env.local');
const quickPath = path.join(__dirname, '.env.local.quick');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(quickPath)) {
    fs.copyFileSync(quickPath, envPath);
    console.log('✅ Created .env.local from template');
  } else {
    console.log('❌ .env.local.quick not found');
    process.exit(1);
  }
}

// Check environment variables
require('dotenv').config({ path: '.env.local' });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || url.includes('your_')) {
  console.log('❌ Please update .env.local with your Supabase URL');
  console.log('Get it from: https://supabase.com/dashboard/project/_/settings/api');
  process.exit(1);
}

if (!key || key.includes('your_')) {
  console.log('❌ Please update .env.local with your Supabase Anon Key');
  console.log('Get it from: https://supabase.com/dashboard/project/_/settings/api');
  process.exit(1);
}

// Generate encryption key if needed
if (!process.env.TOKEN_ENCRYPTION_KEY || process.env.TOKEN_ENCRYPTION_KEY.includes('your_')) {
  try {
    const key = execSync('openssl rand -base64 32', { encoding: 'utf8' }).trim();
    
    let envContent = fs.readFileSync(envPath, 'utf8');
    envContent = envContent.replace(
      /TOKEN_ENCRYPTION_KEY=.*/,
      `TOKEN_ENCRYPTION_KEY=${key}`
    );
    fs.writeFileSync(envPath, envContent);
    
    console.log('✅ Generated encryption key');
  } catch (err) {
    console.log('⚠️  Could not generate encryption key automatically');
    console.log('Please run: openssl rand -base64 32');
  }
}

console.log('\n🎉 Setup complete!');
console.log('\nNext steps:');
console.log('1. Run SQL migrations in Supabase SQL Editor');
console.log('2. Start the app: npm run dev');
console.log('3. Visit: http://localhost:3000');
