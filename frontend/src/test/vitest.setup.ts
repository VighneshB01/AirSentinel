import { vi } from 'vitest';

// Mock Firebase
vi.mock('../firebase', () => ({
  db: {},
  auth: {},
  analytics: null,
  COLLECTIONS: {
    SENSOR_DATA: 'sensor_data',
    ALERTS: 'alerts',
    GEOFENCES: 'geofences'
  },
  handleFirestoreError: vi.fn(),
  createDocument: vi.fn(),
  updateDocument: vi.fn(),
  deleteDocument: vi.fn()
}));

// Mock browser APIs
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock Notification API
Object.defineProperty(window, 'Notification', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    permission: 'granted'
  }))
});

// Mock Web Audio API
Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    createOscillator: vi.fn(() => ({
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      frequency: { value: 0 }
    })),
    createGain: vi.fn(() => ({
      connect: vi.fn(),
      gain: { value: 0 }
    })),
    destination: {}
  }))
});