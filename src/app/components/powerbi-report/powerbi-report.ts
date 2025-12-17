import { Component, ElementRef, Input, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PowerbiService, PowerBIConfig } from '../../services/powerbi.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-powerbi-report',
  imports: [CommonModule],
  templateUrl: './powerbi-report.html',
  styleUrl: './powerbi-report.css'
})
export class PowerbiReport implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('reportContainer', { static: true }) reportContainer!: ElementRef;
  @Input() reportConfig: PowerBIConfig | null = null;
  @Input() reportId: string = '';
  @Input() embedUrl: string = '';
  @Input() accessToken: string = '';

  isLoading: boolean = true;
  errorMessage: string = '';
  embeddedReport: any = null;
  tripId: string = '';
  reportLoaded: boolean = false;
  originalTripId: string = ''; // Store original trip ID to prevent loss

  constructor(
    private powerbiService: PowerbiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get trip ID from query parameters
    this.route.queryParams.subscribe(params => {
      const newTripId = params['tripId'] || '';
      
      // Check if this is a direct report access (new window)
      if (params['reportType'] === 'direct' && params['embedUrl']) {
        this.handleDirectReportAccess(params);
        return;
      }
      
      if (newTripId) {
        this.tripId = newTripId;
        this.originalTripId = newTripId; // Store the original value
        // Store in sessionStorage to persist across route changes
        sessionStorage.setItem('currentTripId', newTripId);
      } else {
        // Try to restore from sessionStorage if not in URL
        const storedTripId = sessionStorage.getItem('currentTripId');
        if (storedTripId) {
          this.tripId = storedTripId;
          this.originalTripId = storedTripId;
        }
      }
      console.log('Trip ID from URL:', this.tripId);
      console.log('All params:', params);
      console.log('Route snapshot URL:', this.router.url);
    });

    // Also check route parameters
    this.route.params.subscribe(params => {
      console.log('Route params:', params);
    });
  }

  ngAfterViewInit(): void {
    // Add a small delay to ensure query params are processed first
    setTimeout(() => {
      if (this.reportConfig) {
        // reportConfig is set (likely from handleDirectReportAccess)
        console.log('Embedding report from reportConfig:', this.reportConfig);
        this.embedReport(this.reportConfig);
      } else if (this.reportId && this.embedUrl && this.accessToken) {
        // Create config from individual inputs
        const config: PowerBIConfig = {
          type: 'report',
          id: this.reportId,
          embedUrl: this.embedUrl,
          accessToken: this.accessToken
        };
        this.embedReport(config);
      } else if (this.tripId) {
        // Create config for trip-based report
        this.loadReportWithTripId();
      } else {
        // Check sessionStorage for tripId
        const storedTripId = sessionStorage.getItem('currentTripId');
        if (storedTripId) {
          this.tripId = storedTripId;
          this.originalTripId = storedTripId;
          this.loadReportWithTripId();
        } else {
          // Use sample config for demo
          this.loadSampleReport();
        }
      }

      // Set up periodic check to ensure tripId preservation
      setInterval(() => {
        this.ensureTripIdPreserved();
      }, 2000); // Check every 2 seconds
    }, 100);
  }

  loadReportWithTripId(): void {
    const config: PowerBIConfig = {
      type: 'report',
      id: 'aub-loaded-tally-report',
      embedUrl: `https://tro-sql-02.clopay.com/Reports/report/Shopfloor%20Reporting/Production/Auburn%20Reports/Aub%20Loaded%20Tally%20Report?rs:embed=true&rc:toolbar=false&rc:parameters=false&p_trip=${encodeURIComponent(this.tripId)}`,
      accessToken: '', // Empty for on-premises
      settings: {
        panes: {
          filters: { expanded: false, visible: false },
          pageNavigation: { visible: true }
        }
      }
    };
    
    this.embedReport(config);
  }

  ngOnDestroy(): void {
    if (this.embeddedReport) {
      this.embeddedReport.off('loaded');
      this.embeddedReport.off('rendered');
      this.embeddedReport.off('error');
    }
  }

  async embedReport(config: PowerBIConfig): Promise<void> {
    try {
      this.isLoading = true;
      this.reportLoaded = false;
      this.errorMessage = '';

      const container = this.reportContainer.nativeElement;
      
      // Clear any existing content
      container.innerHTML = '';

      // Embed the report
      this.embeddedReport = await this.powerbiService.embedReport(container, config);

      // Handle events
      this.embeddedReport.on('loaded', () => {
        this.isLoading = false;
        this.reportLoaded = true;
        // Ensure tripId is preserved after report loads
        this.ensureTripIdPreserved();
        console.log('Report loaded successfully - isLoading:', this.isLoading, 'reportLoaded:', this.reportLoaded, 'tripId:', this.tripId);
        // Report is now ready for user interaction
      });

      this.embeddedReport.on('rendered', () => {
        // Also check tripId preservation after rendering
        this.ensureTripIdPreserved();
        console.log('Report rendered successfully - tripId:', this.tripId, 'originalTripId:', this.originalTripId);
      });

      this.embeddedReport.on('error', (event: any) => {
        this.isLoading = false;
        this.reportLoaded = false;
        this.errorMessage = `Error loading report: ${event.detail.message || 'Unknown error'}`;
        console.error('Report error:', event.detail);
      });

    } catch (error) {
      this.isLoading = false;
      this.reportLoaded = false;
      this.errorMessage = `Failed to embed report: ${error}`;
      console.error('Embed error:', error);
    }
  }

  loadSampleReport(): void {
    this.isLoading = false;
    this.errorMessage = 'Please configure your Power BI report settings. For on-premises Power BI Report Server, ensure your embed URL is accessible and no access token is needed for Windows Authentication.';
  }

  refreshReport(): void {
    if (this.embeddedReport) {
      this.embeddedReport.refresh();
    }
  }

  async generateDirectPDF(): Promise<void> {
    try {
      console.log('📄 Generating direct PDF from report component...');
      
      // Determine report type and trip ID based on current context
      let reportType = 'dashboard';
      let tripId = undefined;
      
      if (this.tripId || this.originalTripId) {
        // This is a trip-based report
        reportType = 'trip';
        tripId = this.tripId || this.originalTripId;
      } else {
        // Check report title to determine type
        const reportTitle = this.getReportTitle().toLowerCase();
        if (reportTitle.includes('analytics') || reportTitle.includes('analysis')) {
          reportType = 'analytics';
        } else if (reportTitle.includes('financial') || reportTitle.includes('cost')) {
          reportType = 'analytics';
        } else {
          reportType = 'dashboard';
        }
      }
      
      console.log(`📊 Generating ${reportType} PDF${tripId ? ` for trip ${tripId}` : ''}`);
      
      // Use the powerbi service to generate PDF directly
      await this.powerbiService.generateDirectPDF(reportType, tripId);
      
      console.log('✅ PDF generated successfully');
      
    } catch (error) {
      console.error('❌ PDF generation failed:', error);
      // You could show a user-friendly message here if needed
    }
  }

  goBack(): void {
    // Clear stored trip ID when going back to dashboard
    sessionStorage.removeItem('currentTripId');
    this.router.navigate(['/dashboard']);
  }

  goToTripInput(): void {
    this.router.navigate(['/trip-input']);
  }

  private ensureTripIdPreserved(): void {
    // If tripId is lost but we have the original, restore it
    if (!this.tripId && this.originalTripId) {
      this.tripId = this.originalTripId;
      console.log('Restored tripId from original:', this.tripId);
    }
    
    // Also try sessionStorage as backup
    if (!this.tripId) {
      const storedTripId = sessionStorage.getItem('currentTripId');
      if (storedTripId) {
        this.tripId = storedTripId;
        this.originalTripId = storedTripId;
        console.log('Restored tripId from sessionStorage:', this.tripId);
      }
    }
  }

  private handleDirectReportAccess(params: any): void {
    // Handle direct report access from new window
    const reportId = params['reportId'];
    const reportName = params['reportName'] || 'Power BI Report';
    const embedUrl = params['embedUrl'];
    
    console.log('🔗 handleDirectReportAccess called with params:', params);
    console.log('📊 ReportId:', reportId, 'ReportName:', reportName, 'EmbedUrl:', embedUrl);
    
    if (embedUrl) {
      const config: PowerBIConfig = {
        type: 'report',
        id: reportId || 'direct-report',
        embedUrl: embedUrl,
        accessToken: '', // Empty for on-premises
        settings: {
          panes: {
            filters: { expanded: false, visible: false },
            pageNavigation: { visible: true }
          }
        }
      };
      
      // Set up for direct report display
      this.reportConfig = config;
      console.log('✅ Direct report access configured successfully:', config);
    } else {
      console.error('❌ No embedUrl found in params for direct report access');
    }
  }

  isNewWindow(): boolean {
    // Check if this is opened in a new window (different from embedded in dashboard)
    return window.opener !== null || this.route.snapshot.queryParams['reportType'] === 'direct';
  }

  closeWindow(): void {
    if (window.opener) {
      window.close();
    } else {
      // Fallback to navigate to dashboard if close doesn't work
      this.router.navigate(['/dashboard']);
    }
  }

  openInMainApp(): void {
    if (window.opener) {
      // Focus the main window and close this one
      window.opener.focus();
      window.close();
    } else {
      // Navigate to dashboard in this window
      this.router.navigate(['/dashboard']);
    }
  }

  getReportTitle(): string {
    const params = this.route.snapshot.queryParams;
    return params['reportName'] || 'Power BI Report';
  }
}
