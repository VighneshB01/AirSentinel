#!/usr/bin/env node

/**
 * AirSentinel Netlify Deployment Script
 * Automates the deployment process to Netlify
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚁 AirSentinel Netlify Deployment Script');
console.log('==========================================\n');

// Check if we're in the right directory
const packageJsonPath = path.join(__dirname, 'package.json');
if (!fs.existsSync(packageJsonPath)) {
  console.error('❌ Error: package.json not found. Please run this script from the frontend directory.');
  process.exit(1);
}

const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
if (packageJson.name !== 'airsentinel-frontend') {
  console.error('❌ Error: This doesn\'t appear to be the AirSentinel frontend directory.');
  process.exit(1);
}

try {
  // Step 1: Install dependencies
  console.log('📦 Installing dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed\n');

  // Step 2: Run build
  console.log('🔨 Building project...');
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build completed\n');

  // Step 3: Check if dist directory exists
  const distPath = path.join(__dirname, 'dist');
  if (!fs.existsSync(distPath)) {
    throw new Error('Build failed - dist directory not found');
  }

  // Step 4: Deploy to Netlify
  console.log('🚀 Deploying to Netlify...');
  
  // Check if netlify CLI is installed
  try {
    execSync('netlify --version', { stdio: 'pipe' });
  } catch (error) {
    console.log('📥 Installing Netlify CLI...');
    execSync('npm install -g netlify-cli', { stdio: 'inherit' });
  }

  // Deploy
  execSync('netlify deploy --prod --dir=dist', { stdio: 'inherit' });
  
  console.log('\n🎉 Deployment completed successfully!');
  console.log('🌐 Your AirSentinel app is now live on Netlify');
  
} catch (error) {
  console.error('\n❌ Deployment failed:', error.message);
  console.log('\n📋 Manual deployment steps:');
  console.log('1. Run: npm install');
  console.log('2. Run: npm run build');
  console.log('3. Run: netlify deploy --prod --dir=dist');
  console.log('4. Or drag the dist folder to https://app.netlify.com/');
  process.exit(1);
}