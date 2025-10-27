/**
 * Tests for formatter utilities
 */

import { Timestamp } from 'firebase/firestore';
import { 
  formatTimestamp, 
  getRelativeTime, 
  formatCO2Level, 
  formatBatteryLevel,
  formatCoordinates,
  formatDistance,
  formatEfficiency,
  formatHashForDisplay,
  formatAlertSeverity,
  formatNumber,
  timestampToDate,
  dateToTimestamp
} from '../formatters';

describe('Formatter Utilities', () => {
  describe('timestampToDate', () => {
    test('should convert Firestore Timestamp to Date', () => {
      const timestamp = Timestamp.now();
      const date = timestampToDate(timestamp);
      
      expect(date).toBeInstanceOf(Date);
      expect(Math.abs(date.getTime() - Date.now())).toBeLessThan(1000); // Within 1 second
    });
  });

  describe('dateToTimestamp', () => {
    test('should convert Date to Firestore Timestamp', () => {
      const date = new Date();
      const timestamp = dateToTimestamp(date);
      
      expect(timestamp).toBeInstanceOf(Timestamp);
      expect(Math.abs(timestamp.toMillis() - date.getTime())).toBeLessThan(1000);
    });
  });

  describe('formatTimestamp', () => {
    test('should format timestamp in different formats', () => {
      const date = new Date('2024-01-15T10:30:00Z');
      
      const shortFormat = formatTimestamp(date, 'short');
      const longFormat = formatTimestamp(date, 'long');
      const timeFormat = formatTimestamp(date, 'time');
      const dateFormat = formatTimestamp(date, 'date');
      
      expect(typeof shortFormat).toBe('string');
      expect(typeof longFormat).toBe('string');
      expect(typeof timeFormat).toBe('string');
      expect(typeof dateFormat).toBe('string');
      
      expect(shortFormat.length).toBeGreaterThan(0);
      expect(longFormat.length).toBeGreaterThan(shortFormat.length);
    });
  });

  describe('getRelativeTime', () => {
    test('should return "Just now" for recent timestamps', () => {
      const now = new Date();
      const recent = new Date(now.getTime() - 30000); // 30 seconds ago
      
      expect(getRelativeTime(recent)).toBe('Just now');
    });

    test('should return minutes for timestamps within an hour', () => {
      const now = new Date();
      const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
      
      expect(getRelativeTime(fiveMinutesAgo)).toBe('5 minutes ago');
    });

    test('should return hours for timestamps within a day', () => {
      const now = new Date();
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
      
      expect(getRelativeTime(twoHoursAgo)).toBe('2 hours ago');
    });
  });

  describe('formatCO2Level', () => {
    test('should format CO2 levels with appropriate classifications', () => {
      const excellent = formatCO2Level(350);
      const good = formatCO2Level(500);
      const moderate = formatCO2Level(700);
      const poor = formatCO2Level(900);
      const hazardous = formatCO2Level(1200);
      
      expect(excellent.level).toBe('excellent');
      expect(excellent.color).toBe('#10B981');
      expect(excellent.value).toBe('350 PPM');
      
      expect(good.level).toBe('good');
      expect(moderate.level).toBe('moderate');
      expect(poor.level).toBe('poor');
      expect(hazardous.level).toBe('hazardous');
    });
  });

  describe('formatBatteryLevel', () => {
    test('should format battery levels with appropriate classifications', () => {
      const critical = formatBatteryLevel(10);
      const low = formatBatteryLevel(25);
      const medium = formatBatteryLevel(50);
      const high = formatBatteryLevel(85);
      
      expect(critical.level).toBe('critical');
      expect(critical.color).toBe('#EF4444');
      expect(critical.value).toBe('10%');
      
      expect(low.level).toBe('low');
      expect(medium.level).toBe('medium');
      expect(high.level).toBe('high');
    });
  });

  describe('formatCoordinates', () => {
    test('should format coordinates with direction indicators', () => {
      const formatted = formatCoordinates(29.8660, 77.8946);
      
      expect(formatted).toContain('N');
      expect(formatted).toContain('E');
      expect(formatted).toContain('29.866');
      expect(formatted).toContain('77.8946');
    });

    test('should handle negative coordinates', () => {
      const formatted = formatCoordinates(-29.8660, -77.8946);
      
      expect(formatted).toContain('S');
      expect(formatted).toContain('W');
    });
  });

  describe('formatDistance', () => {
    test('should format distances in meters for short distances', () => {
      expect(formatDistance(500)).toBe('500 m');
    });

    test('should format distances in kilometers for long distances', () => {
      expect(formatDistance(1500)).toBe('1.50 km');
      expect(formatDistance(2000)).toBe('2.00 km');
    });
  });

  describe('formatEfficiency', () => {
    test('should format efficiency with grades', () => {
      const aPlus = formatEfficiency(97);
      const a = formatEfficiency(92);
      const b = formatEfficiency(85);
      const c = formatEfficiency(75);
      const d = formatEfficiency(65);
      
      expect(aPlus.grade).toBe('A+');
      expect(a.grade).toBe('A');
      expect(b.grade).toBe('B');
      expect(c.grade).toBe('C');
      expect(d.grade).toBe('D');
      
      expect(aPlus.value).toBe('97.0%');
    });
  });

  describe('formatHashForDisplay', () => {
    test('should truncate long hashes', () => {
      const longHash = 'a'.repeat(64);
      const formatted = formatHashForDisplay(longHash);
      
      expect(formatted).toContain('...');
      expect(formatted.length).toBeLessThan(longHash.length);
      expect(formatted.startsWith('aaaaaaaa')).toBe(true);
      expect(formatted.endsWith('aaaaaaaa')).toBe(true);
    });

    test('should not truncate short hashes', () => {
      const shortHash = 'abcd1234';
      const formatted = formatHashForDisplay(shortHash);
      
      expect(formatted).toBe(shortHash);
      expect(formatted).not.toContain('...');
    });
  });

  describe('formatAlertSeverity', () => {
    test('should format alert severities with appropriate styling', () => {
      const warning = formatAlertSeverity('WARNING');
      const danger = formatAlertSeverity('DANGER');
      const critical = formatAlertSeverity('CRITICAL');
      
      expect(warning.label).toBe('Warning');
      expect(danger.label).toBe('Danger');
      expect(critical.label).toBe('Critical');
      
      expect(warning.color).toBe('#F59E0B');
      expect(danger.color).toBe('#EF4444');
      expect(critical.color).toBe('#7C2D12');
    });
  });

  describe('formatNumber', () => {
    test('should format numbers with locale-specific separators', () => {
      const formatted = formatNumber(1234567);
      
      expect(typeof formatted).toBe('string');
      expect(formatted).toContain(','); // Indian locale uses commas
    });
  });
});