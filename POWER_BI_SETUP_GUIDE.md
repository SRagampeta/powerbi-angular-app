# How to Get Embed URL from Power BI Service

This guide provides multiple methods to obtain embed URLs for Power BI reports that you can use in your Angular application.

## Method 1: Power BI Web Interface (Recommended for Beginners)

### Step-by-Step Instructions:

1. **Login to Power BI Service**
   - Go to [app.powerbi.com](https://app.powerbi.com)
   - Sign in with your Power BI account

2. **Navigate to Your Workspace**
   - Select your workspace from the left navigation panel
   - If you don't see your workspace, you might be in "My workspace" by default

3. **Open Your Report**
   - Click on the report you want to embed
   - The report will open in the Power BI viewer

4. **Access Embed Options** (IMPORTANT - Not "Publish to web")
   - **✅ CORRECT Option**: Click on **File** menu → **Embed report** → **Website or portal**
   - **✅ Alternative**: Click on **Share** button (top right) → **Embed report**
   - **❌ AVOID**: Do NOT use "Publish to web" - this creates public links, not secure embeds
   
   **Visual Guide:**
   ```
   File Menu → Embed report → Website or portal
   ```
   OR
   ```
   Share Button → Embed report
   ```

5. **Important: Choose the Right Embedding Type**
   - **"For your organization"** - Requires authentication (recommended for internal apps)
   - **"For customers"** - For public-facing applications (requires Power BI Embedded capacity)
   
   For your Angular application, choose **"For your organization"**

5. **Copy the Embed Information**
   - You should see a dialog titled "Embed report"
   - Look for the iframe code or embed URL
   - **Do NOT use the "Publish to web" public link**
   - The secure embed URL will look like:
     ```
     https://app.powerbi.com/reportEmbed?reportId={REPORT_ID}&groupId={WORKSPACE_ID}
     ```
   - Copy the `src` attribute value from the iframe code

### ⚠️ **Important: Publish to Web vs Embed Report**

| Feature | Publish to Web | Embed Report (Secure) |
|---------|----------------|----------------------|
| **Security** | ❌ Public, anyone can access | ✅ Requires authentication |
| **Usage** | ❌ Not recommended for apps | ✅ Perfect for your Angular app |
| **URL Type** | Public web link | Secure embed URL |
| **Authentication** | None required | Power BI login required |
| **Use Case** | Public sharing | Internal applications |

**For your Angular application, always use "Embed report", never "Publish to web"!**

### Example Embed URL Structure:
```
https://app.powerbi.com/reportEmbed?reportId=12345678-1234-1234-1234-123456789abc&groupId=87654321-4321-4321-4321-abcdef123456
```

Where:
- `reportId`: Your specific report identifier
- `groupId`: Your workspace identifier (omitted for "My Workspace")

## Method 2: Using Power BI REST API

### Prerequisites:
- Azure AD App Registration
- Power BI Pro license
- API permissions configured

### Get Reports from Workspace:
```typescript
// Get all reports from a workspace
GET https://api.powerbi.com/v1.0/myorg/groups/{groupId}/reports
Authorization: Bearer {access_token}
```

### Get Reports from My Workspace:
```typescript
// Get all reports from personal workspace
GET https://api.powerbi.com/v1.0/myorg/reports
Authorization: Bearer {access_token}
```

### API Response Example:
```json
{
  "value": [
    {
      "id": "12345678-1234-1234-1234-123456789abc",
      "name": "Sales Report",
      "embedUrl": "https://app.powerbi.com/reportEmbed?reportId=12345678-1234-1234-1234-123456789abc&groupId=87654321-4321-4321-4321-abcdef123456",
      "webUrl": "https://app.powerbi.com/groups/87654321-4321-4321-4321-abcdef123456/reports/12345678-1234-1234-1234-123456789abc",
      "datasetId": "abcdef12-3456-7890-abcd-ef1234567890"
    }
  ]
}
```

## Method 3: PowerShell Script

```powershell
# Install Power BI PowerShell module
Install-Module -Name MicrosoftPowerBIMgmt -Force

# Connect to Power BI
Connect-PowerBIServiceAccount

# Get all workspaces
Get-PowerBIWorkspace

# Get reports from specific workspace
Get-PowerBIReport -WorkspaceId "your-workspace-id"

# Get reports from My Workspace
Get-PowerBIReport
```

## Method 4: Using the Angular Application

Update your configuration in `src/app/config/powerbi.config.ts`:

```typescript
export const powerBIConfig: PowerBIEnvironment = {
  workspaceId: 'YOUR_WORKSPACE_ID', // From Power BI URL
  // ... other config
};

export const sampleReports: ReportConfig[] = [
  {
    id: 'YOUR_REPORT_ID',
    name: 'Your Report Name',
    embedUrl: 'YOUR_EMBED_URL', // The URL you copied from Power BI
    datasetId: 'YOUR_DATASET_ID'
  }
];
```

## Finding Your IDs

### Workspace ID (Group ID):
1. Navigate to your workspace in Power BI service
2. Look at the URL: `https://app.powerbi.com/groups/{WORKSPACE_ID}/...`
3. The WORKSPACE_ID is the GUID in the URL

### Report ID:
1. Open your report in Power BI service
2. Look at the URL: `https://app.powerbi.com/groups/{WORKSPACE_ID}/reports/{REPORT_ID}/...`
3. The REPORT_ID is the GUID after "reports/"

### Dataset ID:
1. Go to your workspace
2. Click on "Datasets" tab
3. Find your dataset and note its ID from the URL when you click on it

## Authentication for API Access

### Azure AD App Registration Setup:

1. **Create App Registration**:
   - Go to Azure Portal → Azure Active Directory → App registrations
   - Click "New registration"
   - Name: "PowerBI Angular App"
   - Redirect URI: `http://localhost:4200`

2. **Configure API Permissions**:
   - Go to "API permissions"
   - Add permission → Power BI Service
   - Select permissions:
     - `Report.Read.All`
     - `Dataset.Read.All` 
     - `Group.Read.All`
   - Grant admin consent

3. **Get Access Token** (for development):
   ```bash
   # Using Azure CLI
   az login
   az account get-access-token --resource https://analysis.windows.net/powerbi/api
   ```

## Using in Your Angular Application

1. **Update your dashboard component**:
   ```typescript
   // Set your access token and workspace ID
   this.accessToken = 'YOUR_ACCESS_TOKEN';
   this.workspaceId = 'YOUR_WORKSPACE_ID';
   
   // Load reports from Power BI API
   this.loadReportsFromPowerBI();
   ```

2. **For production, implement proper authentication**:
   - Use MSAL (Microsoft Authentication Library)
   - Implement OAuth 2.0 flow
   - Handle token refresh

## Common Issues and Solutions

### 1. "I only see 'Publish to web' option"
**Problem**: You're looking at the wrong menu option.
**Solution**: 
- Don't use "Publish to web" 
- Look for **"Embed report"** in the File menu or Share button
- If you don't see "Embed report", check your Power BI license and permissions

### 2. "Embed report option is grayed out"
**Problem**: Insufficient permissions or license.
**Solution**:
- Ensure you have Power BI Pro license
- Check if you're the report owner or have edit permissions
- Contact your Power BI administrator

### 3. CORS Errors
- Ensure your redirect URI is configured in Azure AD
- Add your domain to the allowed origins

### 2. Authentication Errors
- Verify your Azure AD app permissions
- Check if admin consent is granted
- Ensure proper scopes in token request

### 3. Report Not Loading
- Verify the embed URL is correct
- Check if the access token has required permissions
- Ensure the report exists and is accessible

### 4. Workspace Access
- Verify you have access to the workspace
- Check if the workspace ID is correct
- Ensure proper Power BI license

## Testing Your Setup

1. **Test with sample data first**:
   - Use the sample reports in the dashboard
   - Verify the UI works correctly

2. **Test API connectivity**:
   - Use tools like Postman to test Power BI API calls
   - Verify your access token works

3. **Test embed functionality**:
   - Start with a simple report
   - Check browser console for errors
   - Verify iframe loads correctly

## Additional Resources

- [Power BI Embedded Analytics Documentation](https://docs.microsoft.com/en-us/power-bi/developer/embedded/)
- [Power BI REST API Reference](https://docs.microsoft.com/en-us/rest/api/power-bi/)
- [Power BI JavaScript API](https://github.com/Microsoft/PowerBI-JavaScript)
- [Azure AD App Registration Guide](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)