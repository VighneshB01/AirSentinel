/**
 * Data formatting and timestamp conversion utilities for AirSentinel
 * Provides consistent formatting across the application
 */

import { Timestamp } from 'firebase/firestore';

/**
 * Convert Firestore Timestamp to JavaScript Date
 * @param timestamp - Firestore Timestamp object
 * @returns Date object
 */
export function timestampToDate(timestamp: Timestamp): Date {
  return timestamp.toDate();
}

/**
 * Convert JavaScript Date to Firestore Timestamp
 * @param date - JavaScript Date object
 * @returns Firestore Timestamp
 */
export function dateToTimestamp(date: Date): Timestamp {
  return Timestamp.fromDate(date);
}

/**
 * Convert Unix timestamp (seconds) to Firestore Timestamp
 * @param unixTimestamp - Unix timestamp in seconds
 * @returns Firestore Timestamp
 */
export function unixToTimestamp(unixTimestamp: number): Timestamp {
  return Timestamp.fromMillis(unixTimestamp * 1000);
}

/**
 * Get current timestamp as Firestore Timestamp
 * @returns Current Firestore Timestamp
 */
export function getCurrentTimestamp(): Timestamp {
  return Timestamp.now();
}

/**
 * Format timestamp for display in UI
 * @param timestamp - Firestore Timestamp or Date
 * @param format - Format type ('short', 'long', 'time', 'date')
 * @returns Formatted date string
 */
export function formatTimestamp(
  timestamp: Timestamp | Date,
  format: 'short' | 'long' | 'time' | 'date' | 'datetime' = 'datetime'
): string {
  const date = timestamp instanceof Timestamp ? timestamp.toDate() : timestamp;
  
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata', // Indian Standard Time
  };
  
  switch (format) {
    case 'short':
      options.month = 'short';
      options.day = 'numeric';
      options.hour = '2-digit';
      options.minute = '2-digit';
      break;
    case 'long':
      options.weekday = 'long';
      options.year = 'numeric';
      options.month = 'long';
      options.day = 'numeric';
      options.hour = '2-digit';
      options.minute = '2-digit';
      options.second = '2-digit';
      break;
    case 'time':
      options.hour = '2-digit';
      options.minute = '2-digit';
      options.second = '2-digit';
      break;
    case 'date':
      options.year = 'numeric';
      options.month = 'short';
      options.day = 'numeric';
      break;
    case 'datetime':
    default:
      options.year = 'numeric';
      options.month = 'short';
      options.day = 'numeric';
      options.hour = '2-digit';
      options.minute = '2-digit';
      break;
  }
  
  return date.toLocaleDateString('en-IN', options);
}

/**
 * Get relative time string (e.g., "2 minutes ago")
 * @param timestamp - Firestore Timestamp or Date
 * @returns Relative time string
 */
export function getRelativeTime(timestamp: Timestamp | Date): string {
  const date = timestamp instanceof Timestamp ? timestamp.toDate() : timestamp;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSeconds < 60) {
    return 'Just now';
  } else if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  } else {
    return formatTimestamp(timestamp, 'date');
  }
}

/**
 * Format CO₂ level with appropriate units and color coding
 * @param co2Level - CO₂ level in PPM
 * @returns Formatted CO₂ string with metadata
 */
export function formatCO2Level(co2Level: number): {
  value: string;
  level: 'excellent' | 'good' | 'moderate' | 'poor' | 'hazardous';
  color: string;
} {
  const formatted = `${co2Level.toFixed(0)} PPM`;
  
  let level: 'excellent' | 'good' | 'moderate' | 'poor' | 'hazardous';
  let color: string;
  
  if (co2Level <= 400) {
    level = 'excellent';
    color = '#10B981'; // Green
  } else if (co2Level <= 600) {
    level = 'good';
    color = '#84CC16'; // Light Green
  } else if (co2Level <= 800) {
    level = 'moderate';
    color = '#F59E0B'; // Yellow/Orange
  } else if (co2Level <= 1000) {
    level = 'poor';
    color = '#EF4444'; // Red
  } else {
    level = 'hazardous';
    color = '#7C2D12'; // Dark Red
  }
  
  return { value: formatted, level, color };
}

/**
 * Format battery percentage with appropriate styling
 * @param batteryPercent - Battery level (0-100)
 * @returns Formatted battery string with metadata
 */
export function formatBatteryLevel(batteryPercent: number): {
  value: string;
  level: 'critical' | 'low' | 'medium' | 'high';
  color: string;
} {
  const formatted = `${batteryPercent.toFixed(0)}%`;
  
  let level: 'critical' | 'low' | 'medium' | 'high';
  let color: string;
  
  if (batteryPercent <= 15) {
    level = 'critical';
    color = '#EF4444'; // Red
  } else if (batteryPercent <= 30) {
    level = 'low';
    color = '#F59E0B'; // Orange
  } else if (batteryPercent <= 60) {
    level = 'medium';
    color = '#84CC16'; // Yellow-Green
  } else {
    level = 'high';
    color = '#10B981'; // Green
  }
  
  return { value: formatted, level, color };
}

/**
 * Format coordinates for display
 * @param latitude - Latitude coordinate
 * @param longitude - Longitude coordinate
 * @param precision - Number of decimal places (default: 4)
 * @returns Formatted coordinate string
 */
export function formatCoordinates(
  latitude: number,
  longitude: number,
  precision: number = 4
): string {
  const lat = latitude.toFixed(precision);
  const lng = longitude.toFixed(precision);
  const latDir = latitude >= 0 ? 'N' : 'S';
  const lngDir = longitude >= 0 ? 'E' : 'W';
  
  return `${Math.abs(parseFloat(lat))}°${latDir}, ${Math.abs(parseFloat(lng))}°${lngDir}`;
}

/**
 * Format distance in appropriate units
 * @param distanceMeters - Distance in meters
 * @returns Formatted distance string
 */
export function formatDistance(distanceMeters: number): string {
  if (distanceMeters < 1000) {
    return `${distanceMeters.toFixed(0)} m`;
  } else {
    return `${(distanceMeters / 1000).toFixed(2)} km`;
  }
}

/**
 * Format efficiency score with appropriate styling
 * @param efficiency - Efficiency percentage (0-100)
 * @returns Formatted efficiency with grade and color
 */
export function formatEfficiency(efficiency: number): {
  value: string;
  grade: string;
  color: string;
} {
  const value = `${efficiency.toFixed(1)}%`;
  
  let grade: string;
  let color: string;
  
  if (efficiency >= 95) {
    grade = 'A+';
    color = '#10B981'; // Green
  } else if (efficiency >= 90) {
    grade = 'A';
    color = '#84CC16'; // Light Green
  } else if (efficiency >= 80) {
    grade = 'B';
    color = '#F59E0B'; // Yellow
  } else if (efficiency >= 70) {
    grade = 'C';
    color = '#F97316'; // Orange
  } else {
    grade = 'D';
    color = '#EF4444'; // Red
  }
  
  return { value, grade, color };
}

/**
 * Format file size in human-readable format
 * @param bytes - Size in bytes
 * @returns Formatted size string
 */
export function formatFileSize(bytes: number): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * Format hash string for display (truncated with ellipsis)
 * @param hash - Full hash string
 * @param startChars - Number of characters to show at start (default: 8)
 * @param endChars - Number of characters to show at end (default: 8)
 * @returns Truncated hash string
 */
export function formatHashForDisplay(
  hash: string,
  startChars: number = 8,
  endChars: number = 8
): string {
  if (hash.length <= startChars + endChars) {
    return hash;
  }
  
  return `${hash.substring(0, startChars)}...${hash.substring(hash.length - endChars)}`;
}

/**
 * Format alert severity for display
 * @param severity - Alert severity level
 * @returns Formatted severity with styling info
 */
export function formatAlertSeverity(severity: 'WARNING' | 'DANGER' | 'CRITICAL'): {
  label: string;
  color: string;
  bgColor: string;
} {
  switch (severity) {
    case 'WARNING':
      return {
        label: 'Warning',
        color: '#F59E0B',
        bgColor: '#FEF3C7'
      };
    case 'DANGER':
      return {
        label: 'Danger',
        color: '#EF4444',
        bgColor: '#FEE2E2'
      };
    case 'CRITICAL':
      return {
        label: 'Critical',
        color: '#7C2D12',
        bgColor: '#FED7D7'
      };
    default:
      return {
        label: 'Unknown',
        color: '#6B7280',
        bgColor: '#F3F4F6'
      };
  }
}

/**
 * Format number with appropriate thousand separators
 * @param num - Number to format
 * @param locale - Locale for formatting (default: 'en-IN')
 * @returns Formatted number string
 */
export function formatNumber(num: number, locale: string = 'en-IN'): string {
  return num.toLocaleString(locale);
}

/**
 * Calculate and format time duration between two timestamps
 * @param startTime - Start timestamp
 * @param endTime - End timestamp
 * @returns Formatted duration string
 */
export function formatDuration(startTime: Timestamp | Date, endTime: Timestamp | Date): string {
  const start = startTime instanceof Timestamp ? startTime.toDate() : startTime;
  const end = endTime instanceof Timestamp ? endTime.toDate() : endTime;
  
  const diffMs = end.getTime() - start.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffDays > 0) {
    return `${diffDays}d ${diffHours % 24}h ${diffMinutes % 60}m`;
  } else if (diffHours > 0) {
    return `${diffHours}h ${diffMinutes % 60}m`;
  } else if (diffMinutes > 0) {
    return `${diffMinutes}m ${diffSeconds % 60}s`;
  } else {
    return `${diffSeconds}s`;
  }
}