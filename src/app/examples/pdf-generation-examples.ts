// PDF Generation Examples for Power BI Angular App
// Copy these examples into your components to generate PDFs

export class PDFGenerationExamples {
  
  constructor(private powerbiService: any) {}

  // Example 1: Generate a simple dashboard PDF
  async generateDashboardPDF() {
    try {
      console.log('🚀 Starting dashboard PDF generation...');
      await this.powerbiService.generateDashboardReportPDF();
      console.log('✅ Dashboard PDF generated successfully!');
      alert('Dashboard PDF has been generated and downloaded!');
    } catch (error) {
      console.error('❌ Dashboard PDF generation failed:', error);
      alert('Failed to generate dashboard PDF. Check console for details.');
    }
  }

  // Example 2: Generate an analytics report PDF
  async generateAnalyticsPDF() {
    try {
      console.log('📊 Starting analytics PDF generation...');
      await this.powerbiService.generateAnalyticsReportPDF();
      console.log('✅ Analytics PDF generated successfully!');
      alert('Analytics PDF has been generated and downloaded!');
    } catch (error) {
      console.error('❌ Analytics PDF generation failed:', error);
      alert('Failed to generate analytics PDF. Check console for details.');
    }
  }

  // Example 3: Generate a trip-specific report PDF
  async generateTripPDF(tripId: string) {
    try {
      console.log(`🚛 Starting trip PDF generation for trip: ${tripId}...`);
      await this.powerbiService.generateTripReportPDF(tripId);
      console.log(`✅ Trip ${tripId} PDF generated successfully!`);
      alert(`Trip ${tripId} PDF has been generated and downloaded!`);
    } catch (error) {
      console.error(`❌ Trip ${tripId} PDF generation failed:`, error);
      alert(`Failed to generate trip ${tripId} PDF. Check console for details.`);
    }
  }

  // Example 4: Generate PDF from current Power BI report display
  async generateCurrentReportPDF() {
    try {
      console.log('📋 Capturing current Power BI report...');
      
      // Find the Power BI report container
      const container = document.querySelector('.powerbi-report-container') ||
                       document.querySelector('#powerbi-container') ||
                       document.querySelector('iframe');
      
      if (!container) {
        throw new Error('No Power BI report container found');
      }

      await this.powerbiService.generateClientSidePDF(
        container as HTMLElement, 
        'Current Power BI Report'
      );
      
      console.log('✅ Current report PDF generated successfully!');
      alert('Current report PDF has been generated and downloaded!');
    } catch (error) {
      console.error('❌ Current report PDF generation failed:', error);
      alert('Failed to generate current report PDF. Check console for details.');
    }
  }

  // Example 5: Generate PDF with custom report type
  async generateCustomPDF(reportType: string, tripId?: string) {
    try {
      console.log(`🔧 Starting custom PDF generation for type: ${reportType}...`);
      await this.powerbiService.generateDirectPDF(reportType, tripId);
      console.log(`✅ Custom ${reportType} PDF generated successfully!`);
      alert(`Custom ${reportType} PDF has been generated and downloaded!`);
    } catch (error) {
      console.error(`❌ Custom ${reportType} PDF generation failed:`, error);
      alert(`Failed to generate custom ${reportType} PDF. Check console for details.`);
    }
  }

  // Example 6: Preview report data before generating PDF
  previewReportData(reportType: string, tripId?: string) {
    try {
      console.log(`👀 Previewing ${reportType} report data...`);
      const previewData = this.powerbiService.getReportDataPreview(reportType, tripId);
      console.log('Report data preview:', previewData);
      return previewData;
    } catch (error) {
      console.error('❌ Failed to preview report data:', error);
      return null;
    }
  }

  // Example 7: Generate multiple PDFs in sequence
  async generateMultiplePDFs(reportTypes: string[]) {
    console.log('🚀 Starting batch PDF generation...');
    const results = [];

    for (const reportType of reportTypes) {
      try {
        console.log(`📄 Generating ${reportType} PDF...`);
        await this.powerbiService.generateDirectPDF(reportType);
        results.push({ type: reportType, status: 'success' });
        console.log(`✅ ${reportType} PDF generated`);
        
        // Add small delay between generations
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`❌ ${reportType} PDF failed:`, error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        results.push({ type: reportType, status: 'failed', error: errorMessage });
      }
    }

    console.log('📊 Batch generation complete:', results);
    return results;
  }

  // Example 8: Generate PDF with loading indicator
  async generatePDFWithLoading(reportType: string) {
    // Show loading indicator
    const loadingElement = document.createElement('div');
    loadingElement.innerHTML = `
      <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                  background: rgba(0,0,0,0.7); display: flex; justify-content: center; 
                  align-items: center; z-index: 9999; color: white; font-family: Arial;">
        <div style="text-align: center;">
          <div>🔄 Generating PDF...</div>
          <div style="margin-top: 10px;">Please wait...</div>
        </div>
      </div>
    `;
    document.body.appendChild(loadingElement);

    try {
      await this.powerbiService.generateDirectPDF(reportType);
      alert('PDF generated successfully!');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      alert('PDF generation failed: ' + errorMessage);
    } finally {
      // Remove loading indicator
      document.body.removeChild(loadingElement);
    }
  }
}

// Usage in your Angular components:
/*

// In your component class:
import { PowerbiService } from '../services/powerbi.service';

export class YourComponent {
  private pdfExamples: PDFGenerationExamples;

  constructor(private powerbiService: PowerbiService) {
    this.pdfExamples = new PDFGenerationExamples(powerbiService);
  }

  // Button click handlers:
  onGenerateDashboard() {
    this.pdfExamples.generateDashboardPDF();
  }

  onGenerateAnalytics() {
    this.pdfExamples.generateAnalyticsPDF();
  }

  onGenerateTrip() {
    const tripId = 'TRIP123'; // Get from user input or route
    this.pdfExamples.generateTripPDF(tripId);
  }

  onGenerateCurrent() {
    this.pdfExamples.generateCurrentReportPDF();
  }
}

// In your component template:
<button (click)="onGenerateDashboard()" class="btn btn-primary">📊 Generate Dashboard PDF</button>
<button (click)="onGenerateAnalytics()" class="btn btn-success">📈 Generate Analytics PDF</button>
<button (click)="onGenerateTrip()" class="btn btn-info">🚛 Generate Trip PDF</button>
<button (click)="onGenerateCurrent()" class="btn btn-warning">📋 Capture Current Report</button>

*/