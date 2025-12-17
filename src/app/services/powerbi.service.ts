import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import * as pbi from 'powerbi-client';
import { models } from 'powerbi-client';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { DirectPDFGenerator, ReportData } from './direct-pdf-generator';
import { ReportDataService } from './report-data.service';

// Import Power BI interfaces
const { powerbi } = window as any;

export interface PowerBIConfig {
  type: string;
  id: string;
  embedUrl: string;
  accessToken?: string;
  tokenType?: any;
  settings?: any;
}

interface IEmbedConfiguration {
  type: string;
  id: string;
  embedUrl: string;
  accessToken: string;
  tokenType: any;
  settings?: any;
}

interface ReportInfo {
  id: string;
  name: string;
  embedUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class PowerbiService {

  private powerbi: any;
  private isOnPremises: boolean = false;
  private pdfGenerator: DirectPDFGenerator;

  constructor(
    private http: HttpClient,
    private reportDataService: ReportDataService
  ) {
    // Initialize PowerBI service
    this.powerbi = (window as any).powerbi;
    this.pdfGenerator = new DirectPDFGenerator();
  }

  /**
   * Embeds a Power BI report in the specified container
   */
  async embedReport(embedContainer: HTMLElement, config: PowerBIConfig): Promise<any> {
    try {
      // Clear any existing content
      embedContainer.innerHTML = '';

      // Check if this is an on-premises report (no accessToken means on-premises)
      this.isOnPremises = !config.accessToken;
      
      if (this.isOnPremises) {
        console.log('Detected on-premises Power BI Report Server');
        return await this.embedOnPremisesReport(embedContainer, config);
      } else {
        console.log('Detected cloud Power BI');
        return await this.embedCloudReport(embedContainer, config);
      }

    } catch (error) {
      console.error('Error in embedReport:', error);
      throw error;
    }
  }

  /**
   * Embeds on-premises Power BI reports - simple iframe approach
   */
  private async embedOnPremisesReport(embedContainer: HTMLElement, config: PowerBIConfig): Promise<any> {
    try {
      // Clear any existing content
      embedContainer.innerHTML = '';

      console.log('📊 Embedding Power BI report directly:', config.embedUrl);

      // Simple iframe embed - clean and direct
      embedContainer.innerHTML = `
        <iframe src="${config.embedUrl}" 
                width="100%" 
                height="100%" 
                frameborder="0" 
                style="border: none; min-height: 600px;">
          Your browser does not support iframes. Please <a href="${config.embedUrl}" target="_blank">click here to view the report</a>.
        </iframe>
      `;

      return this.createMockReportObject(embedContainer);

    } catch (error) {
      console.error('Error embedding on-premises report:', error);
      throw error;
    }
  }

  /**
   * Embeds cloud Power BI reports using PowerBI SDK
   */
  private async embedCloudReport(embedContainer: HTMLElement, config: PowerBIConfig): Promise<any> {
    try {
      // Configure the embed settings
      const embedConfig: IEmbedConfiguration = {
        type: config.type,
        id: config.id,
        embedUrl: config.embedUrl,
        accessToken: config.accessToken!,
        tokenType: config.tokenType || models.TokenType.Embed,
        settings: {
          panes: {
            filters: {
              expanded: false,
              visible: true
            },
            pageNavigation: {
              visible: true
            }
          },
          background: models.BackgroundType.Transparent,
          ...config.settings
        }
      };

      // Embed the report
      const report = this.powerbi.embed(embedContainer, embedConfig);

      // Handle the loaded event
      report.off('loaded');
      report.on('loaded', () => {
        console.log('Report loaded successfully');
      });

      // Handle the rendered event
      report.off('rendered');
      report.on('rendered', () => {
        console.log('Report rendered successfully');
      });

      // Handle errors
      report.off('error');
      report.on('error', (event: any) => {
        console.error('Report error:', event.detail);
      });

      return report;
    } catch (error) {
      console.error('Error embedding report:', error);
      throw error;
    }
  }

  /**
   * Gets a list of reports from Power BI service
   */
  getReports(accessToken: string): Observable<ReportInfo[]> {
    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    };

    return this.http.get<any>('https://api.powerbi.com/v1.0/myorg/reports', { headers });
  }

  /**
   * Gets an embed token for a specific report
   */
  getEmbedToken(reportId: string, accessToken: string): Observable<any> {
    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    };

    const requestBody = {
      reports: [{ id: reportId }],
      datasets: []
    };

    return this.http.post('https://api.powerbi.com/v1.0/myorg/GenerateToken', requestBody, { headers });
  }

  /**
   * Get configuration for test/demo purposes
   */
  getTestConfig(): PowerBIConfig {
    return {
      type: 'report',
      id: 'YOUR_REPORT_ID',
      embedUrl: 'YOUR_EMBED_URL',
      accessToken: 'YOUR_ACCESS_TOKEN',
      tokenType: models.TokenType.Embed,
      settings: {
        panes: {
          filters: {
            expanded: false,
            visible: true
          },
          pageNavigation: {
            visible: true
          }
        },
        background: models.BackgroundType.Transparent
      }
    };
  }

  /**
   * Export current report with format selection
   */
  exportCurrentReport(embedUrl: string, format?: string): void {
    const selectedFormat = format || 'PDF';
    this.exportReport(embedUrl, selectedFormat);
  }

  /**
   * Get available export formats
   */
  getAvailableExportFormats(): string[] {
    return ['PDF', 'Excel', 'CSV', 'Word', 'PowerPoint', 'PNG', 'TIFF', 'XML'];
  }

  /**
   * Public method to generate PDF from any report container
   */
  async generateReportPDF(containerSelector: string, reportTitle?: string): Promise<void> {
    const container = document.querySelector(containerSelector) as HTMLElement;
    if (container) {
      await this.generateClientSidePDF(container, reportTitle || 'Power BI Report');
    } else {
      console.error('Report container not found:', containerSelector);
      alert('Report container not found. Please ensure the report is loaded.');
    }
  }

  /**
   * Enhanced export method with multiple approaches for getting actual report content
   */
  async exportReportContent(container: HTMLElement, format: string = 'PDF', reportTitle?: string): Promise<void> {
    const iframe = container.querySelector('iframe') as HTMLIFrameElement;
    if (!iframe) {
      alert('No Power BI report found to export.');
      return;
    }

    const title = reportTitle || 'Power BI Report';
    
    if (format.toUpperCase() === 'PDF') {
      // Show options to user for PDF export
      const choice = this.showExportOptions();
      
      switch (choice) {
        case '1':
          // Method 1: Try direct iframe capture (limited by cross-origin)
          await this.generateClientSidePDF(container, title);
          break;
        case '2':
          // Method 2: Open in new window for browser print
          this.openReportForPrinting(iframe.src, title);
          break;
        case '3':
          // Method 3: Use Power BI's native export (if available)
          this.openReportForNativeExport(iframe.src, format);
          break;
        default:
          // Default to new window method
          this.openReportForPrinting(iframe.src, title);
      }
    } else {
      // For non-PDF formats, always use Power BI's native export
      this.openReportForNativeExport(iframe.src, format);
    }
  }

  /**
   * Show export method options to user
   */
  private showExportOptions(): string {
    const message = `Choose PDF export method:

1. Quick capture (may show container instead of report content)
2. Open in new window for browser print (recommended)
3. Use Power BI's native export features

Which method would you like to use?`;

    return prompt(message, '2') || '2';
  }

  /**
   * Open report with native Power BI export features
   */
  private openReportForNativeExport(embedUrl: string, format: string): void {
    if (!embedUrl) {
      alert('No report URL available for export.');
      return;
    }

    // Remove embed restrictions to access full Power BI interface
    const fullReportUrl = embedUrl
      .replace('rs:embed=true', '')
      .replace('&rc:toolbar=false', '')
      .replace('rc:toolbar=false&', '')
      .replace('&rc:parameters=false', '')
      .replace('&rc:parameters=true', '');

    const exportWindow = window.open(
      fullReportUrl,
      'powerbi-export',
      'width=1400,height=900,scrollbars=yes,resizable=yes,menubar=yes,toolbar=yes'
    );

    if (exportWindow) {
      setTimeout(() => {
        alert(`Report opened with full Power BI interface. Look for export options in the Power BI toolbar to download as ${format}.`);
        exportWindow.focus();
      }, 1500);
    } else {
      alert('Popup blocked. Please allow popups and try again.');
    }
  }
  async exportReportAdvanced(embedUrl: string, format: string, container?: HTMLElement, reportTitle?: string): Promise<void> {
    const formatUpper = format.toUpperCase();
    
    try {
      if (formatUpper === 'PDF' && container) {
        console.log('📄 Using client-side PDF generation...');
        await this.generateClientSidePDF(container, reportTitle || 'Power BI Report');
      } else if (formatUpper === 'PNG' && container) {
        console.log('🖼️ Generating PNG screenshot...');
        await this.generateScreenshot(container, 'PNG', reportTitle || 'Power BI Report');
      } else if ((formatUpper === 'JPG' || formatUpper === 'JPEG') && container) {
        console.log('🖼️ Generating JPG screenshot...');
        await this.generateScreenshot(container, 'JPEG', reportTitle || 'Power BI Report');
      } else {
        console.log(`📊 Using server-based export for ${format}...`);
        this.exportReportServerSide(embedUrl, format);
      }
    } catch (error) {
      console.error(`❌ Export failed for ${format}:`, error);
      // Fallback to server-side export
      this.exportReportServerSide(embedUrl, format);
    }
  }

  /**
   * Generate screenshot in PNG or JPEG format
   */
  private async generateScreenshot(container: HTMLElement, format: 'PNG' | 'JPEG', title: string): Promise<void> {
    try {
      this.showLoadingOverlay(container, `Generating ${format} screenshot...`);
      
      const canvas = await html2canvas(container, {
        useCORS: true,
        allowTaint: true,
        scale: 2,
        backgroundColor: format === 'JPEG' ? '#ffffff' : null
      });

      // Create download link
      const link = document.createElement('a');
      link.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${Date.now()}.${format.toLowerCase()}`;
      link.href = canvas.toDataURL(`image/${format.toLowerCase()}`, 0.95);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this.hideLoadingOverlay(container);
      console.log(`✅ ${format} screenshot generated successfully!`);
    } catch (error) {
      this.hideLoadingOverlay(container);
      throw error;
    }
  }

  /**
   * Server-side export fallback
   */
  private exportReportServerSide(embedUrl: string, format: string): void {
    if (!embedUrl) {
      console.error('No embed URL available for export');
      alert('Cannot export: No report URL available');
      return;
    }

    // Open the report in a new window where user can use Power BI's native export
    const exportUrl = embedUrl.replace('rs:embed=true', '').replace('&rc:toolbar=false', '');
    window.open(exportUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
    
    // Show helpful message
    setTimeout(() => {
      alert(`The report has been opened in a new window. Use Power BI's export features to download as ${format}.`);
    }, 1000);
  }

  /**
   * Export report in various formats for on-premises Power BI Report Server
   */
  exportReport(embedUrl: string, format: string = 'PDF'): void {
    if (!embedUrl) {
      console.error('No embed URL available for export');
      return;
    }

    try {
      // Convert the embed URL to export URL
      const exportUrl = this.createExportUrl(embedUrl, format);
      
      if (exportUrl) {
        console.log(`🔗 Exporting report as ${format}:`, exportUrl);
        
        // Open export URL in new window/tab for download
        const exportWindow = window.open(exportUrl, '_blank');
        
        if (!exportWindow) {
          // Fallback: create download link if popup blocked
          this.createDownloadLink(exportUrl, format);
        }
      } else {
        // Fallback: Open the report URL directly where user can use Power BI's export
        console.log('Using fallback export method');
        window.open(embedUrl.replace('rs:embed=true', ''), '_blank');
      }
    } catch (error) {
      console.error('Error exporting report:', error);
      // Fallback to opening the report directly
      window.open(embedUrl.replace('rs:embed=true', ''), '_blank');
    }
  }

  /**
   * Create export URL for Power BI Report Server
   */
  private createExportUrl(embedUrl: string, format: string): string | null {
    try {
      // Remove embed parameters and add export format
      let exportUrl = embedUrl.replace('rs:embed=true', '');
      exportUrl = exportUrl.replace('&rc:toolbar=false', '');
      exportUrl = exportUrl.replace('rc:toolbar=false&', '');
      exportUrl = exportUrl.replace('&rc:parameters=true', '');
      exportUrl = exportUrl.replace('&rc:parameters=false', '');
      
      // Add export format parameter
      const separator = exportUrl.includes('?') ? '&' : '?';
      const formatParam = this.getFormatParameter(format);
      
      if (formatParam) {
        exportUrl += `${separator}rs:Format=${formatParam}`;
        return exportUrl;
      }
      
      return null;
    } catch (error) {
      console.error('Error creating export URL:', error);
      return null;
    }
  }

  /**
   * Get the format parameter for Power BI Report Server export
   */
  private getFormatParameter(format: string): string | null {
    const formatMap: { [key: string]: string } = {
      'PDF': 'PDF',
      'Excel': 'EXCELOPENXML',
      'CSV': 'CSV',
      'XML': 'XML',
      'Word': 'WORDOPENXML',
      'PowerPoint': 'PPTX',
      'TIFF': 'TIFF',
      'PNG': 'PNG'
    };

    return formatMap[format.toUpperCase()] || formatMap['PDF'];
  }

  /**
   * Create a download link as fallback when popup is blocked
   */
  private createDownloadLink(url: string, format: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.download = `report_export.${format.toLowerCase()}`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Generate PDF directly from the displayed report without server connection
   */
  async generateClientSidePDF(container: HTMLElement, reportTitle: string = 'Power BI Report'): Promise<void> {
    try {
      console.log('📄 Generating client-side PDF...');
      
      // Find the iframe containing the report
      const iframe = container.querySelector('iframe') as HTMLIFrameElement;
      if (!iframe) {
        throw new Error('No report iframe found for PDF generation');
      }

      // Show loading indicator
      this.showLoadingOverlay(container, 'Generating PDF...');

      try {
        // Method 1: Try to access iframe content directly (same-origin only)
        const iframeDocument = iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDocument && this.isSameOrigin(iframe.src)) {
          console.log('🎯 Capturing iframe content directly...');
          await this.generatePDFFromIframeContent(iframeDocument, reportTitle);
        } else {
          // Method 2: Use Power BI's built-in export API if available
          await this.tryPowerBIExportAPI(iframe, reportTitle);
        }
      } catch (crossOriginError) {
        console.log('❌ Cannot access iframe content - using alternative method');
        // Method 3: Open report in new window with print instructions
        await this.openReportForPrinting(iframe.src, reportTitle);
      }

      this.hideLoadingOverlay(container);

    } catch (error) {
      this.hideLoadingOverlay(container);
      console.error('❌ Error generating PDF:', error);
      // Fallback: Open report in new window
      const iframe = container.querySelector('iframe') as HTMLIFrameElement;
      this.openReportForPrinting(iframe?.src || '', reportTitle);
    }
  }

  /**
   * Check if iframe source is same-origin
   */
  private isSameOrigin(url: string): boolean {
    try {
      const reportUrl = new URL(url);
      const currentUrl = new URL(window.location.href);
      return reportUrl.origin === currentUrl.origin;
    } catch {
      return false;
    }
  }

  /**
   * Generate PDF from iframe document content (same-origin only)
   */
  private async generatePDFFromIframeContent(doc: Document, title: string): Promise<void> {
    // Look for the main report content area
    const reportContent = doc.querySelector('#reportContainer, .report-container, [data-testid="report-embed"]') 
                         || doc.body;

    const canvas = await html2canvas(reportContent as HTMLElement, {
      useCORS: true,
      allowTaint: true,
      scale: 2,
      width: reportContent.scrollWidth,
      height: reportContent.scrollHeight,
      backgroundColor: '#ffffff'
    });

    await this.createPDFFromCanvas(canvas, title);
  }

  /**
   * Try to use Power BI's export API through postMessage
   */
  private async tryPowerBIExportAPI(iframe: HTMLIFrameElement, title: string): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log('🔄 Attempting Power BI export API...');
      
      // Listen for messages from the iframe
      const messageHandler = (event: MessageEvent) => {
        if (event.source === iframe.contentWindow) {
          if (event.data.type === 'exportComplete') {
            window.removeEventListener('message', messageHandler);
            resolve();
          } else if (event.data.type === 'exportError') {
            window.removeEventListener('message', messageHandler);
            reject(new Error(event.data.error));
          }
        }
      };

      window.addEventListener('message', messageHandler);

      // Try to send export command to Power BI iframe
      try {
        iframe.contentWindow?.postMessage({
          type: 'export',
          format: 'pdf',
          filename: title
        }, '*');

        // Timeout after 5 seconds
        setTimeout(() => {
          window.removeEventListener('message', messageHandler);
          reject(new Error('Export API timeout'));
        }, 5000);

      } catch (error) {
        window.removeEventListener('message', messageHandler);
        reject(error);
      }
    });
  }

  /**
   * Open report in new window with print/export instructions
   */
  private async openReportForPrinting(embedUrl: string, title: string): Promise<void> {
    if (!embedUrl) {
      throw new Error('No embed URL available');
    }

    // Remove embed parameters to get the full report view
    const printUrl = embedUrl
      .replace('rs:embed=true', '')
      .replace('&rc:toolbar=false', '')
      .replace('rc:toolbar=false&', '')
      .replace('&rc:parameters=false', '')
      .replace('&rc:parameters=true', '');

    // Open in new window optimized for printing
    const printWindow = window.open(
      printUrl, 
      'powerbi-print', 
      'width=1200,height=800,scrollbars=yes,resizable=yes,menubar=yes,toolbar=yes'
    );

    if (printWindow) {
      // Show instructions to user
      setTimeout(() => {
        const instructions = `
Report opened in new window for PDF export.

Options:
1. Use browser's Print function (Ctrl+P) and "Save as PDF"
2. Use Power BI's export features in the toolbar
3. Right-click and select "Print" or "Save as PDF"

The new window contains the full report without embedding restrictions.
        `;
        
        if (confirm(instructions + '\n\nClick OK to focus the report window, or Cancel to continue.')) {
          printWindow.focus();
        }
      }, 1000);
    } else {
      alert('Popup blocked. Please allow popups for this site and try again.');
    }
  }

  /**
   * Create PDF from canvas
   */
  private async createPDFFromCanvas(canvas: HTMLCanvasElement, title: string): Promise<void> {
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
    
    const imgWidth = 297; // A4 landscape width
    const pageHeight = 210; // A4 landscape height
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    let position = 0;

    // Add title page
    pdf.setFontSize(16);
    pdf.text(title, 20, 20);
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, 20, 30);
    pdf.text('Source: Power BI Report', 20, 40);

    // Add the image
    if (heightLeft <= pageHeight - 50) {
      // Fits on one page
      pdf.addImage(imgData, 'PNG', 10, 50, imgWidth - 20, imgHeight);
    } else {
      // Multiple pages needed
      pdf.addImage(imgData, 'PNG', 0, 50, imgWidth, imgHeight);
      heightLeft -= pageHeight - 50;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
    }

    // Download the PDF
    const filename = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${Date.now()}.pdf`;
    pdf.save(filename);
    
    console.log('✅ PDF generated:', filename);
  }

  /**
   * Generate PDF from iframe document content
   */
  private async generatePDFFromDocument(doc: Document, title: string): Promise<void> {
    const canvas = await html2canvas(doc.body, {
      useCORS: true,
      allowTaint: true,
      scale: 2,
      width: doc.body.scrollWidth,
      height: doc.body.scrollHeight
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
    
    const imgWidth = 297; // A4 landscape width
    const pageHeight = 210; // A4 landscape height
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    let position = 0;

    // Add title page
    pdf.setFontSize(16);
    pdf.text(title, 20, 20);
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, 20, 30);

    // Add the image
    pdf.addImage(imgData, 'PNG', 0, 40, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    // Add additional pages if needed
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // Download the PDF
    pdf.save(`${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${Date.now()}.pdf`);
  }

  /**
   * Generate PDF from container (fallback method)
   */
  private async generatePDFFromContainer(container: HTMLElement, title: string): Promise<void> {
    const canvas = await html2canvas(container, {
      useCORS: true,
      allowTaint: true,
      scale: 1.5,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4');
    
    const imgWidth = 297;
    const pageHeight = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    // Add title
    pdf.setFontSize(16);
    pdf.text(title, 20, 20);
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, 20, 30);
    
    // Add the captured image
    if (imgHeight > pageHeight - 40) {
      // Scale down if too large
      const scaledHeight = pageHeight - 40;
      const scaledWidth = (canvas.width * scaledHeight) / canvas.height;
      pdf.addImage(imgData, 'PNG', 10, 40, scaledWidth, scaledHeight);
    } else {
      pdf.addImage(imgData, 'PNG', 10, 40, imgWidth - 20, imgHeight);
    }

    pdf.save(`${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${Date.now()}.pdf`);
  }

  /**
   * Show loading overlay during PDF generation
   */
  private showLoadingOverlay(container: HTMLElement, message: string): void {
    const overlay = document.createElement('div');
    overlay.id = 'pdf-loading-overlay';
    overlay.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 9999;
      font-family: Arial, sans-serif;
    `;
    overlay.innerHTML = `
      <div style="text-align: center;">
        <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #007bff; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
        <h3>${message}</h3>
        <p>Please wait while we capture and process the report...</p>
      </div>
      <style>
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
    `;
    container.style.position = 'relative';
    container.appendChild(overlay);
  }

  /**
   * Hide loading overlay
   */
  private hideLoadingOverlay(container: HTMLElement): void {
    const overlay = container.querySelector('#pdf-loading-overlay');
    if (overlay) {
      overlay.remove();
    }
  }

  /**
   * Create mock report object for compatibility
   */
  private createMockReportObject(container: HTMLElement): any {
    const iframe = container.querySelector('iframe');
    
    return {
      on: (event: string, handler: Function) => {
        if (event === 'loaded') {
          // Simulate loaded event after a short delay
          setTimeout(() => handler(), 500);
        }
        if (event === 'rendered') {
          // Simulate rendered event 
          setTimeout(() => handler(), 1000);
        }
      },
      off: (event: string) => {
        // Mock implementation for event cleanup
        console.log(`Event handler removed: ${event}`);
      },
      refresh: () => {
        if (iframe) {
          iframe.src = iframe.src;
        } else {
          location.reload();
        }
      },
      fullscreen: () => {
        if (iframe && iframe.requestFullscreen) {
          iframe.requestFullscreen();
        } else {
          console.log('Fullscreen: Opening report in new window');
          window.open(iframe?.src || '', '_blank', 'width=' + screen.width + ',height=' + screen.height + ',left=0,top=0');
        }
      },
      print: () => {
        console.log('Print: Use Ctrl+P in the report window');
        window.print();
      },
      exportData: (format: string) => {
        if (format.toUpperCase() === 'PDF') {
          // Use enhanced client-side PDF generation with multiple methods
          const reportTitle = container.querySelector('h1, h2, h3')?.textContent || 'Power BI Report';
          this.generateClientSidePDF(container, reportTitle);
        } else {
          // For other formats, open report in new window for manual export
          console.log(`Export format ${format} - opening report in new window for manual export`);
          if (iframe?.src) {
            const exportUrl = iframe.src
              .replace('rs:embed=true', '')
              .replace('&rc:toolbar=false', '')
              .replace('rc:toolbar=false&', '');
            window.open(exportUrl, '_blank', 'width=1200,height=800,menubar=yes,toolbar=yes');
            
            setTimeout(() => {
              alert(`Report opened in new window. Use Power BI's export features to download as ${format}.`);
            }, 1000);
          }
        }
      },
      setAccessToken: (token: string) => {
        console.log('setAccessToken called (not applicable for on-premises)');
      },
      updateSettings: (settings: any) => {
        console.log('updateSettings called:', settings);
      }
    };
  }

  /**
   * Generate PDF directly from data without connecting to Power BI
   */
  async generateDirectPDF(reportType: string, tripId?: string): Promise<void> {
    try {
      console.log('🚀 Generating direct PDF for report type:', reportType);
      
      // Get data from report data service
      const reportData = this.reportDataService.convertToReportData(reportType, tripId);
      
      // Generate PDF directly
      await this.pdfGenerator.generateReportPDF(reportData);
      
      console.log('✅ Direct PDF generation completed successfully');
      
    } catch (error) {
      console.error('❌ Error generating direct PDF:', error);
      throw error;
    }
  }

  /**
   * Generate trip report PDF
   */
  async generateTripReportPDF(tripId: string): Promise<void> {
    return this.generateDirectPDF('trip', tripId);
  }

  /**
   * Generate dashboard report PDF
   */
  async generateDashboardReportPDF(): Promise<void> {
    return this.generateDirectPDF('dashboard');
  }

  /**
   * Generate analytics report PDF
   */
  async generateAnalyticsReportPDF(): Promise<void> {
    return this.generateDirectPDF('analytics');
  }

  /**
   * Preview report data before generating PDF
   */
  getReportDataPreview(reportType: string, tripId?: string): any {
    return this.reportDataService.convertToReportData(reportType, tripId);
  }
}