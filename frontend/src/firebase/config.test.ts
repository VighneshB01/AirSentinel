// Firebase configuration tests
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock environment variables
const mockEnv = {
  VITE_FIREBASE_API_KEY: 'test-api-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'test-project.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'test-project',
  VITE_FIREBASE_STORAGE_BUCKET: 'test-project.appspot.com',
  VITE_FIREBASE_MESSAGING_SENDER_ID: '123456789',
  VITE_FIREBASE_APP_ID: '1:123456789:web:abcdef123456',
  DEV: true
};

// Mock import.meta.env
vi.stubGlobal('import.meta', {
  env: mockEnv
});

// Mock Firebase modules
vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({ name: 'test-app' }))
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({ type: 'firestore' })),
  connectFirestoreEmulator: vi.fn(),
  enableNetwork: vi.fn(),
  disableNetwork: vi.fn()
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({ type: 'auth' })),
  connectAuthEmulator: vi.fn()
}));

vi.mock('firebase/functions', () => ({
  getFunctions: vi.fn(() => ({ type: 'functions' })),
  connectFunctionsEmulator: vi.fn()
}));

describe('Firebase Configuration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    console.log = vi.fn();
    console.error = vi.fn();
    console.warn = vi.fn();
  });

  it('should initialize Firebase with correct configuration', async () => {
    const { initializeApp } = await import('firebase/app');
    
    // Import the config module to trigger initialization
    await import('./config');
    
    expect(initializeApp).toHaveBeenCalledWith({
      apiKey: 'test-api-key',
      authDomain: 'test-project.firebaseapp.com',
      projectId: 'test-project',
      storageBucket: 'test-project.appspot.com',
      messagingSenderId: '123456789',
      appId: '1:123456789:web:abcdef123456',
      measurementId: undefined
    });
  });

  it('should initialize Firestore, Auth, and Functions', async () => {
    const { getFirestore } = await import('firebase/firestore');
    const { getAuth } = await import('firebase/auth');
    const { getFunctions } = await import('firebase/functions');
    
    await import('./config');
    
    expect(getFirestore).toHaveBeenCalled();
    expect(getAuth).toHaveBeenCalled();
    expect(getFunctions).toHaveBeenCalled();
  });

  it('should throw error when required environment variables are missing', async () => {
    // Mock missing environment variables
    vi.stubGlobal('import.meta', {
      env: {
        VITE_FIREBASE_API_KEY: '',
        VITE_FIREBASE_PROJECT_ID: 'test-project'
      }
    });

    await expect(async () => {
      // Clear module cache and re-import
      vi.resetModules();
      await import('./config');
    }).rejects.toThrow('Missing Firebase configuration');
  });

  it('should log development mode message', async () => {
    await import('./config');
    
    expect(console.log).toHaveBeenCalledWith('🔥 Firebase initialized in development mode');
  });
});

describe('Firebase Utilities', () => {
  it('should export utility functions', async () => {
    const utils = await import('./utils');
    
    expect(utils.COLLECTIONS).toBeDefined();
    expect(utils.handleFirestoreError).toBeDefined();
    expect(utils.createDocument).toBeDefined();
    expect(utils.updateDocument).toBeDefined();
    expect(utils.deleteDocument).toBeDefined();
    expect(utils.getDocument).toBeDefined();
    expect(utils.getDocuments).toBeDefined();
  });

  it('should validate coordinates correctly', async () => {
    const { validateCoordinates } = await import('./utils');
    
    expect(validateCoordinates(29.8660, 77.8946)).toBe(true);
    expect(validateCoordinates(91, 0)).toBe(false);
    expect(validateCoordinates(0, 181)).toBe(false);
  });

  it('should validate CO2 levels correctly', async () => {
    const { validateCO2Level } = await import('./utils');
    
    expect(validateCO2Level(450)).toBe(true);
    expect(validateCO2Level(-1)).toBe(false);
    expect(validateCO2Level(10001)).toBe(false);
  });

  it('should validate battery levels correctly', async () => {
    const { validateBatteryLevel } = await import('./utils');
    
    expect(validateBatteryLevel(85)).toBe(true);
    expect(validateBatteryLevel(-1)).toBe(false);
    expect(validateBatteryLevel(101)).toBe(false);
  });

  it('should validate device IDs correctly', async () => {
    const { validateDeviceId } = await import('./utils');
    
    expect(validateDeviceId('drone-001')).toBe(true);
    expect(validateDeviceId('test_device_123')).toBe(true);
    expect(validateDeviceId('')).toBe(false);
    expect(validateDeviceId('device with spaces')).toBe(false);
  });
});