import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import Papa from 'papaparse';

// Types for our data
interface DroneData {
  id: string;
  lat: number;
  lng: number;
  status: string;
  battery: number;
  co2: number;
  altitude: number;
  speed: number;
  timestamp?: string;
}

interface AnalyticsData {
  totalDrones: number;
  activeDrones: number;
  warningDrones: number;
  criticalDrones: number;
  lockedDrones: number;
  avgBattery: number;
  avgCO2: number;
  flightEfficiency: number;
  batteryOptimization: number;
  routeAccuracy: number;
  co2Monitored: string;
  areasCovered: string;
  flightHours: string;
  energySaved: string;
  carbonReduction: string;
}

// Generate sample data for demonstration
const generateSampleData = (drones: DroneData[]): any[] => {
  const sampleData = [];
  const now = new Date();
  
  // Generate historical data for the last 24 hours
  for (let i = 0; i < 24; i++) {
    const timestamp = new Date(now.getTime() - (i * 60 * 60 * 1000));
    
    drones.forEach(drone => {
      sampleData.push({
        timestamp: timestamp.toISOString(),
        droneId: drone.id,
        latitude: drone.lat + (Math.random() - 0.5) * 0.001,
        longitude: drone.lng + (Math.random() - 0.5) * 0.001,
        battery: Math.max(10, drone.battery - Math.random() * 5),
        co2Level: drone.co2 + (Math.random() - 0.5) * 50,
        altitude: drone.altitude + (Math.random() - 0.5) * 20,
        speed: drone.speed + (Math.random() - 0.5) * 5,
        status: drone.status,
        temperature: 20 + Math.random() * 15,
        humidity: 40 + Math.random() * 30,
        windSpeed: Math.random() * 10,
        flightTime: Math.random() * 120,
        energyConsumed: Math.random() * 50
      });
    });
  }
  
  return sampleData.reverse(); // Most recent first
};

// Export CSV functionality
export const exportToCSV = (drones: DroneData[]): void => {
  try {
    const data = generateSampleData(drones);
    
    // Convert to CSV
    const csv = Papa.unparse(data, {
      header: true,
      delimiter: ',',
      newline: '\n'
    });
    
    // Create and download file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `airsentinel-data-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show success notification
    showNotification('✅ CSV Export Successful', 'Data exported successfully to CSV file', 'success');
    
  } catch (error) {
    console.error('CSV Export Error:', error);
    showNotification('❌ CSV Export Failed', 'Failed to export data to CSV', 'error');
  }
};

// Generate PDF Report functionality
export const generatePDFReport = async (drones: DroneData[], analytics: AnalyticsData): Promise<void> => {
  try {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Header
    pdf.setFillColor(59, 130, 246);
    pdf.rect(0, 0, pageWidth, 40, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('🚁 AirSentinel Analytics Report', 20, 25);
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 20, 35);
    
    // Reset text color
    pdf.setTextColor(0, 0, 0);
    
    let yPosition = 60;
    
    // Executive Summary
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text('📊 Executive Summary', 20, yPosition);
    yPosition += 15;
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    
    const summaryData = [
      `Total Drones Monitored: ${analytics.totalDrones}`,
      `Active Drones: ${analytics.activeDrones}`,
      `Average Battery Level: ${analytics.avgBattery}%`,
      `Average CO₂ Reading: ${analytics.avgCO2} PPM`,
      `Flight Efficiency: ${analytics.flightEfficiency}%`,
      `Battery Optimization: ${analytics.batteryOptimization}%`,
      `Route Accuracy: ${analytics.routeAccuracy}%`
    ];
    
    summaryData.forEach(item => {
      pdf.text(item, 25, yPosition);
      yPosition += 8;
    });
    
    yPosition += 10;
    
    // Environmental Impact
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text('🌍 Environmental Impact', 20, yPosition);
    yPosition += 15;
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    
    const environmentalData = [
      `CO₂ Monitored: ${analytics.co2Monitored}`,
      `Areas Covered: ${analytics.areasCovered}`,
      `Flight Hours: ${analytics.flightHours}`,
      `Energy Saved: ${analytics.energySaved}`,
      `Carbon Footprint Reduction: ${analytics.carbonReduction}`
    ];
    
    environmentalData.forEach(item => {
      pdf.text(item, 25, yPosition);
      yPosition += 8;
    });
    
    yPosition += 10;
    
    // Drone Status Table
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text('🚁 Current Drone Status', 20, yPosition);
    yPosition += 15;
    
    // Table headers
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Drone ID', 25, yPosition);
    pdf.text('Status', 60, yPosition);
    pdf.text('Battery', 90, yPosition);
    pdf.text('CO₂ (PPM)', 120, yPosition);
    pdf.text('Altitude (m)', 150, yPosition);
    pdf.text('Speed (m/s)', 180, yPosition);
    
    yPosition += 8;
    
    // Draw line under headers
    pdf.line(20, yPosition - 2, pageWidth - 20, yPosition - 2);
    yPosition += 5;
    
    // Table data
    pdf.setFont('helvetica', 'normal');
    drones.forEach(drone => {
      if (yPosition > pageHeight - 30) {
        pdf.addPage();
        yPosition = 30;
      }
      
      pdf.text(drone.id, 25, yPosition);
      pdf.text(drone.status.toUpperCase(), 60, yPosition);
      pdf.text(`${drone.battery}%`, 90, yPosition);
      pdf.text(`${drone.co2}`, 120, yPosition);
      pdf.text(`${drone.altitude}`, 150, yPosition);
      pdf.text(`${drone.speed}`, 180, yPosition);
      
      yPosition += 8;
    });
    
    // Footer
    const footerY = pageHeight - 20;
    pdf.setFontSize(8);
    pdf.setTextColor(128, 128, 128);
    pdf.text('Generated by AirSentinel Drone Monitoring System - IIT Roorkee', 20, footerY);
    pdf.text(`Page 1 of ${pdf.getNumberOfPages()}`, pageWidth - 40, footerY);
    
    // Save the PDF
    pdf.save(`airsentinel-report-${new Date().toISOString().split('T')[0]}.pdf`);
    
    showNotification('✅ PDF Report Generated', 'Comprehensive report generated successfully', 'success');
    
  } catch (error) {
    console.error('PDF Generation Error:', error);
    showNotification('❌ PDF Generation Failed', 'Failed to generate PDF report', 'error');
  }
};

// Email Summary functionality
export const sendEmailSummary = async (drones: DroneData[], analytics: AnalyticsData): Promise<void> => {
  try {
    // Create email content
    const emailSubject = `AirSentinel Daily Summary - ${new Date().toLocaleDateString()}`;
    
    const emailBody = `
Dear Team,

Here's your daily AirSentinel drone monitoring summary for ${new Date().toLocaleDateString()}:

📊 SYSTEM OVERVIEW
• Total Drones: ${analytics.totalDrones}
• Active Drones: ${analytics.activeDrones}
• Warning Status: ${analytics.warningDrones}
• Critical Status: ${analytics.criticalDrones}
• Locked Drones: ${analytics.lockedDrones}

🔋 PERFORMANCE METRICS
• Average Battery Level: ${analytics.avgBattery}%
• Flight Efficiency: ${analytics.flightEfficiency}%
• Battery Optimization: ${analytics.batteryOptimization}%
• Route Accuracy: ${analytics.routeAccuracy}%

🌍 ENVIRONMENTAL IMPACT
• CO₂ Monitored: ${analytics.co2Monitored}
• Areas Covered: ${analytics.areasCovered}
• Flight Hours: ${analytics.flightHours}
• Energy Saved: ${analytics.energySaved}
• Carbon Reduction: ${analytics.carbonReduction}

🚁 DRONE STATUS SUMMARY
${drones.map(drone => 
  `• ${drone.id}: ${drone.status.toUpperCase()} | Battery: ${drone.battery}% | CO₂: ${drone.co2} PPM`
).join('\n')}

For detailed analytics and real-time monitoring, please visit the AirSentinel dashboard.

Best regards,
AirSentinel Monitoring System
IIT Roorkee
    `.trim();
    
    // Create mailto link
    const mailtoLink = `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    
    // Open email client
    window.open(mailtoLink);
    
    showNotification('📧 Email Summary Ready', 'Email client opened with summary content', 'success');
    
  } catch (error) {
    console.error('Email Summary Error:', error);
    showNotification('❌ Email Summary Failed', 'Failed to prepare email summary', 'error');
  }
};

// Notification system
const showNotification = (title: string, message: string, type: 'success' | 'error' | 'info' = 'info'): void => {
  // Create notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    color: white;
    padding: 16px 20px;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    max-width: 400px;
    animation: slideIn 0.3s ease-out;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;
  
  notification.innerHTML = `
    <div style="font-weight: 600; margin-bottom: 4px;">${title}</div>
    <div style="font-size: 14px; opacity: 0.9;">${message}</div>
  `;
  
  // Add animation styles
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
  
  document.body.appendChild(notification);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    }, 300);
  }, 5000);
  
  // Click to dismiss
  notification.addEventListener('click', () => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  });
};

// Export all functions
export { showNotification };