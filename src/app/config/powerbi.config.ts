// Power BI Configuration
// Replace these values with your actual Power BI workspace information

export interface PowerBIEnvironment {
  // Power BI Workspace Configuration
  workspaceId: string;
  
  // Authentication Settings
  clientId: string;  // Azure AD App Registration Client ID
  authority: string; // Azure AD Authority URL
  redirectUri: string; // Redirect URI for authentication
  
  // Power BI Service URLs
  apiUrl: string;
  embedUrl: string;
  
  // Default Settings
  settings: {
    filterPaneEnabled: boolean;
    navContentPaneEnabled: boolean;
    background: string;
  };
}

export const powerBIConfig: PowerBIEnvironment = {
  workspaceId: 'YOUR_WORKSPACE_ID', // Replace with your Power BI workspace ID
  
  // Azure AD Configuration
  clientId: 'YOUR_CLIENT_ID', // Replace with your Azure AD app registration client ID
  authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID', // Replace YOUR_TENANT_ID
  redirectUri: 'http://localhost:4200', // Update for production
  
  // Power BI API URLs
  apiUrl: 'https://api.powerbi.com/v1.0/myorg',
  embedUrl: 'https://app.powerbi.com',
  
  // Default embed settings
  settings: {
    filterPaneEnabled: true,
    navContentPaneEnabled: true,
    background: 'transparent'
  }
};

// Sample report configurations
// Replace these with your actual Power BI reports
export interface ReportConfig {
  id: string;
  name: string;
  embedUrl: string;
  datasetId: string;
}

export const sampleReports: ReportConfig[] = [
  {
    id: 'SAMPLE_REPORT_ID_1',
    name: 'Sales Dashboard',
    embedUrl: 'https://app.powerbi.com/reportEmbed?reportId=SAMPLE_REPORT_ID_1&groupId=YOUR_WORKSPACE_ID',
    datasetId: 'SAMPLE_DATASET_ID_1'
  },
  {
    id: 'SAMPLE_REPORT_ID_2',
    name: 'Financial Overview',
    embedUrl: 'https://app.powerbi.com/reportEmbed?reportId=SAMPLE_REPORT_ID_2&groupId=YOUR_WORKSPACE_ID',
    datasetId: 'SAMPLE_DATASET_ID_2'
  },
  {
    id: 'SAMPLE_REPORT_ID_3',
    name: 'Customer Analytics',
    embedUrl: 'https://app.powerbi.com/reportEmbed?reportId=SAMPLE_REPORT_ID_3&groupId=YOUR_WORKSPACE_ID',
    datasetId: 'SAMPLE_DATASET_ID_3'
  }
];

/*
=== SETUP INSTRUCTIONS ===

1. Create an Azure AD App Registration:
   - Go to Azure Portal > Azure Active Directory > App registrations
   - Create a new registration
   - Note the Application (client) ID
   - Add redirect URI: http://localhost:4200 (for development)

2. Configure Power BI API permissions:
   - In your app registration, go to API permissions
   - Add Power BI Service permissions
   - Grant admin consent

3. Enable Power BI Embedding:
   - Go to Power BI Admin Portal
   - Enable "Allow service principals to use Power BI APIs"
   - Add your app to the security group

4. Get your Power BI workspace and report information:
   - Go to your Power BI workspace
   - Copy the workspace ID from the URL
   - Copy report IDs and embed URLs from report settings

5. Update this configuration file:
   - Replace all placeholder values with your actual IDs
   - Update URLs for production deployment

6. For production deployment:
   - Update redirectUri to your production URL
   - Consider using environment variables for sensitive data
   - Implement proper authentication flow

=== AUTHENTICATION NOTES ===

This configuration supports embedding for your organization.
For embedding for customers, you'll need to implement different authentication.

For development, you might need to temporarily use access tokens.
For production, implement proper OAuth 2.0 flow with MSAL.
*/