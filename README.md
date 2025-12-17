# Power BI Angular Application# PowerbiAngularApp



A comprehensive Angular application for embedding and displaying Power BI reports with a modern, responsive dashboard interface.This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.5.



## Features## Development server



- 📊 **Power BI Report Embedding**: Seamlessly embed Power BI reports using the PowerBI JavaScript SDKTo start a local development server, run:

- 🎨 **Modern Dashboard UI**: Clean, responsive dashboard with sidebar navigation

- 🔄 **Interactive Controls**: Refresh, fullscreen, print, and export functionality```bash

- 📱 **Responsive Design**: Mobile-friendly layout that adapts to different screen sizesng serve

- ⚡ **Angular 18**: Built with the latest Angular framework and standalone components```

- 🎯 **TypeScript**: Full TypeScript support for better development experience

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Project Structure

## Code scaffolding

```

src/Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

├── app/

│   ├── components/```bash

│   │   ├── dashboard/          # Main dashboard componentng generate component component-name

│   │   └── powerbi-report/     # Power BI report display component```

│   ├── services/

│   │   └── powerbi.service.ts  # Power BI integration serviceFor a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

│   ├── config/

│   │   └── powerbi.config.ts   # Power BI configuration```bash

│   ├── app.routes.ts           # Application routingng generate --help

│   └── app.config.ts           # Application configuration```

└── styles.css                  # Global styles

```## Building



## PrerequisitesTo build the project run:



Before running this application, you need:```bash

ng build

1. **Node.js** (version 18 or higher)```

2. **Angular CLI** (installed globally)

3. **Power BI Pro or Premium license**This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

4. **Azure AD App Registration** for Power BI API access

## Running unit tests

## Quick Start

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

### 1. Install Dependencies

```bash

```bashng test

npm install```

```

## Running end-to-end tests

### 2. Configure Power BI Settings

For end-to-end (e2e) testing, run:

Edit `src/app/config/powerbi.config.ts` and replace the placeholder values:

```bash

```typescriptng e2e

export const powerBIConfig: PowerBIEnvironment = {```

  workspaceId: 'YOUR_ACTUAL_WORKSPACE_ID',

  clientId: 'YOUR_AZURE_AD_CLIENT_ID', Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

  authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID',

  redirectUri: 'http://localhost:4200',## Additional Resources

  // ... other settings

};For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

```

### 3. Update Sample Reports

In the same config file, replace the sample reports with your actual reports:

```typescript
export const sampleReports: ReportConfig[] = [
  {
    id: 'YOUR_ACTUAL_REPORT_ID',
    name: 'Your Report Name',
    embedUrl: 'YOUR_ACTUAL_EMBED_URL',
    datasetId: 'YOUR_ACTUAL_DATASET_ID'
  }
  // ... add more reports
];
```

### 4. Run the Application

```bash
ng serve
```

Open your browser and navigate to `http://localhost:4200`

## Detailed Setup Guide

### Azure AD App Registration

1. **Create App Registration**:
   - Go to [Azure Portal](https://portal.azure.com) > Azure Active Directory > App registrations
   - Click "New registration"
   - Name: "PowerBI Angular App"
   - Redirect URI: `http://localhost:4200` (for development)

2. **Configure API Permissions**:
   - Go to "API permissions" in your app registration
   - Add permission > Power BI Service
   - Select the required permissions (Report.Read.All, Dataset.Read.All, etc.)
   - Grant admin consent

3. **Get Application Details**:
   - Copy the "Application (client) ID"
   - Copy the "Directory (tenant) ID"

### Power BI Configuration

1. **Enable Service Principals**:
   - Go to [Power BI Admin Portal](https://app.powerbi.com/admin-portal)
   - Navigate to "Tenant settings"
   - Enable "Allow service principals to use Power BI APIs"
   - Add your app to the specific security group

2. **Get Workspace Information**:
   - Open your Power BI workspace
   - Copy the workspace ID from the URL: `https://app.powerbi.com/groups/{workspace-id}/`

3. **Get Report Information**:
   - Open a report in your workspace
   - Go to "File" > "Embed report" > "Website or portal"
   - Copy the report ID and embed URL

## Usage

### Basic Usage

1. **Dashboard Navigation**: Use the sidebar to select different reports
2. **Report Controls**: Use the toolbar buttons for refresh, fullscreen, print, and export
3. **Responsive Design**: The layout automatically adjusts for mobile devices

### Custom Reports

To add new reports, update the `initializeReports()` method in `dashboard.component.ts`:

```typescript
this.reports = [
  {
    id: 'your-report-id',
    name: 'Your Report Name',
    description: 'Report description',
    isActive: false
  }
  // ... add more reports
];
```

## Build and Deployment

### Development Build

```bash
ng build
```

### Production Build

```bash
ng build --configuration production
```

## Troubleshooting

### Common Issues

1. **"Report failed to load"**:
   - Check your access token validity
   - Verify report ID and embed URL
   - Ensure proper API permissions

2. **Authentication errors**:
   - Verify Azure AD app configuration
   - Check redirect URI settings
   - Ensure proper tenant ID

3. **CORS errors**:
   - Add your domain to Azure AD app redirect URIs
   - Check Power BI embedding settings

## Resources

- [Power BI Embedded Analytics](https://powerbi.microsoft.com/en-us/developers/embedded-analytics/)
- [Power BI JavaScript API](https://github.com/Microsoft/PowerBI-JavaScript)
- [Angular Development Guide](https://angular.dev/tutorials)
- [Azure AD Authentication](https://docs.microsoft.com/en-us/azure/active-directory/develop/)