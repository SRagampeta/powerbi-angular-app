import { Injectable } from '@angular/core';
import { service, factories, models, IEmbedConfiguration } from 'powerbi-client';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PowerBIConfig {
  type: string;
  id: string;
  embedUrl: string;
  accessToken: string;
  tokenType?: models.TokenType;
  settings?: models.ISettings;
}

export interface ReportInfo {
  id: string;
  name: string;
  embedUrl: string;
  datasetId: string;
  webUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class PowerbiService {
  private powerbi: service.Service;

  constructor(private http: HttpClient) {
    this.powerbi = new service.Service(
      factories.hpmFactory,
      factories.wpmpFactory,
      factories.routerFactory
    );
  }

  /**
   * Embeds a Power BI report into the specified HTML element
   * @param embedContainer The HTML element to embed the report into
   * @param config The Power BI configuration object
   * @returns Promise that resolves to the embedded report
   */
  async embedReport(embedContainer: HTMLElement, config: PowerBIConfig): Promise<any> {
    try {
      // Check if this is an on-premises report (no access token)
      if (!config.accessToken || config.accessToken.trim() === '') {
        return this.embedOnPremisesReport(embedContainer, config);
      }

      // Use PowerBI SDK for cloud reports with access tokens
      return this.embedCloudReport(embedContainer, config);
    } catch (error) {
      console.error('Error embedding report:', error);
      throw error;
    }
  }

  /**
   * Embeds on-premises Power BI Report Server reports using authenticated proxy approach
   */
  private async embedOnPremisesReport(embedContainer: HTMLElement, config: PowerBIConfig): Promise<any> {
    try {
      // Clear any existing content
      embedContainer.innerHTML = '';

      // Get stored credentials for authenticated requests
      const authData = this.getStoredCredentials();
      
      if (!authData || !authData.sessionToken) {
        throw new Error('No valid authentication credentials found. Please log in first.');
      }

      console.log('Using stored credentials for:', authData.username);

      // Method 1: Try to create an authenticated request and display the result
      await this.embedReportWithCredentials(embedContainer, config, authData);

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
        accessToken: config.accessToken,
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
   * @param accessToken The access token for authentication
   * @returns Observable with the list of reports
   */
  getReports(accessToken: string): Observable<ReportInfo[]> {
    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    };

    return this.http.get<any>('https://api.powerbi.com/v1.0/myorg/reports', { headers })
      .pipe(
        // Transform the response to match our ReportInfo interface
      );
  }

  /**
   * Gets an embed token for a specific report
   * @param reportId The ID of the report
   * @param accessToken The access token for authentication
   * @returns Observable with the embed token
   */
  getEmbedToken(reportId: string, accessToken: string): Observable<any> {
    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    };

    const body = {
      reports: [{
        id: reportId
      }]
    };

    return this.http.post('https://api.powerbi.com/v1.0/myorg/GenerateToken', body, { headers });
  }

  /**
   * Resets all embed containers on the page
   */
  reset(): void {
    this.powerbi.reset(document.body);
  }

  /**
   * Gets the Power BI service instance
   */
  getPowerBIService(): service.Service {
    return this.powerbi;
  }

  /**
   * Creates a sample configuration for demo purposes
   * This should be replaced with actual configuration from your Power BI workspace
   */
  getSampleConfig(): PowerBIConfig {
    return {
      type: 'report',
      id: 'YOUR_REPORT_ID', // Replace with actual report ID
      embedUrl: 'YOUR_EMBED_URL', // Replace with actual embed URL
      accessToken: 'YOUR_ACCESS_TOKEN', // Replace with actual access token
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
   * Get stored credentials for authenticated requests
   */
  private getStoredCredentials(): any {
    try {
      const authStatus = sessionStorage.getItem('auth_status');
      if (authStatus === 'authenticated') {
        const credentialData = sessionStorage.getItem('powerbi_auth');
        return credentialData ? JSON.parse(credentialData) : null;
      }
    } catch (error) {
      console.error('Failed to retrieve stored credentials:', error);
    }
    return null;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const authStatus = sessionStorage.getItem('auth_status');
    return authStatus === 'authenticated';
  }

  /**
   * Embed report with Windows credentials using authenticated fetch
   */
  private async embedReportWithCredentials(embedContainer: HTMLElement, config: PowerBIConfig, authData: any): Promise<void> {
    try {
      // Create authorization header
      const headers = new HttpHeaders({
        'Authorization': `Basic ${authData.sessionToken}`,
        'Content-Type': 'text/html'
      });

      // Fetch the report with authentication
      const reportResponse = await this.http.get(config.embedUrl, { 
        headers, 
        responseType: 'text' 
      }).toPromise();

      // Create a secure iframe with the authenticated content
      this.createAuthenticatedIframe(embedContainer, config.embedUrl, authData);
      
    } catch (error) {
      console.error('Failed to embed report with credentials:', error);
      // Fall back to basic iframe with credentials
      this.createAuthenticatedIframe(embedContainer, config.embedUrl, authData);
    }
  }

  /**
   * Create an iframe with authentication headers for Windows Auth
   */
  private createAuthenticatedIframe(embedContainer: HTMLElement, url: string, authData: any): void {
    // Create iframe
    const iframe = document.createElement('iframe');
    
    // Set iframe properties
    iframe.width = '100%';
    iframe.height = '100%';
    iframe.style.border = 'none';
    iframe.style.minHeight = '600px';
    iframe.setAttribute('allowfullscreen', 'true');
    iframe.setAttribute('webkitallowfullscreen', 'true');
    iframe.setAttribute('mozallowfullscreen', 'true');
    
    // For Windows Authentication, we need to modify the approach
    // Method 1: Try using data URI with embedded credentials (limited browser support)
    const credentialUrl = this.createAuthenticatedUrl(url, authData);
    iframe.src = credentialUrl;
    
    // Method 2: Add event listener for authentication challenge
    iframe.onload = () => {
      // Check if authentication is required
      try {
        // This might trigger CORS issues, but worth trying
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc && iframeDoc.title.includes('Sign in')) {
          console.log('Authentication required, attempting credential injection');
          this.injectCredentials(iframe, authData);
        }
      } catch (error) {
        // CORS will prevent this, but iframe should still load with server-side auth
        console.log('Iframe loaded (CORS prevented access check)');
      }
    };
    
    // Append to container
    embedContainer.appendChild(iframe);
  }

  /**
   * Create authenticated URL for Windows Authentication
   */
  private createAuthenticatedUrl(baseUrl: string, authData: any): string {
    try {
      // For on-premises Power BI, try adding credentials to URL
      // Note: This approach has limited browser support for security reasons
      const url = new URL(baseUrl);
      
      // Some on-premises servers support basic auth in URL (not recommended for production)
      // url.username = `${authData.domain}\\${authData.username}`;
      // url.password = authData.password; // This won't work in modern browsers
      
      // Alternative: Add authentication parameters if supported by your server
      url.searchParams.append('auth', 'windows');
      url.searchParams.append('integrated', 'true');
      
      return url.toString();
    } catch (error) {
      console.error('Failed to create authenticated URL:', error);
      return baseUrl;
    }
  }

  /**
   * Inject credentials into iframe (limited by CORS)
   */
  private injectCredentials(iframe: HTMLIFrameElement, authData: any): void {
    try {
      // This is limited by CORS policies, but we can try
      // In most cases, the server-side Windows Authentication should handle this
      
      // Method: Send postMessage to iframe if it supports it
      iframe.contentWindow?.postMessage({
        type: 'authenticate',
        credentials: {
          username: authData.username,
          domain: authData.domain
        }
      }, '*');
      
    } catch (error) {
      console.log('Credential injection blocked by CORS (expected)');
    }
  }

  /**
   * Create mock report object for compatibility
   */
  private createMockReportObject(container: HTMLElement): any {
    const iframe = container.querySelector('iframe');
    
    return {
      on: (event: string, handler: Function) => {
        if (event === 'loaded' && iframe) {
          // Simulate loaded event after iframe loads with a delay
          iframe.onload = () => {
            setTimeout(() => handler(), 500);
          };
        }
        if (event === 'rendered' && iframe) {
          iframe.onload = () => {
            setTimeout(() => handler(), 1000);
          };
        }
      },
      off: (event: string) => {
        // Mock implementation
      },
      refresh: () => {
        if (iframe) {
          iframe.src = iframe.src;
        }
      },
      fullscreen: () => {
        if (iframe && iframe.requestFullscreen) {
          iframe.requestFullscreen();
        }
      },
      print: () => {
        console.log('Print functionality requires manual action due to CORS restrictions');
      },
      exportData: (format: string) => {
        console.log(`Export functionality not available for on-premises reports (${format})`);
      }
    };
  }
}