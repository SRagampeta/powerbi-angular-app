# Quick Visual Guide: Finding the Embed Option in Power BI

## ✅ CORRECT: Embed Report (Secure)

### Method 1: File Menu
```
1. Open your report in Power BI Service
2. Click "File" (top left)
3. Click "Embed report" 
4. Click "Website or portal"
5. Choose "For your organization"
6. Copy the iframe src URL
```

### Method 2: Share Button  
```
1. Open your report in Power BI Service
2. Click "Share" button (top right)
3. Click "Embed report"
4. Choose "For your organization" 
5. Copy the iframe src URL
```

## ❌ INCORRECT: Publish to Web (Public)

**DO NOT USE THIS for your Angular application!**

```
❌ File → Publish to web (Creates public links - NOT secure)
```

## What You Should See

### ✅ Correct Embed Dialog:
- Title: "Embed report"
- Options: "For your organization" / "For customers"
- Shows iframe code with secure URL
- URL contains: `reportEmbed?reportId=...&groupId=...`

### ❌ Wrong Publish Dialog:
- Title: "Publish to web" 
- Warning about public access
- Shows public web link
- URL contains: `reportEmbed?reportId=...` (no groupId, different format)

## Example of Correct Embed URL:
```
https://app.powerbi.com/reportEmbed?reportId=12345678-1234-1234-1234-123456789abc&groupId=87654321-4321-4321-4321-abcdef123456
```

## If You Don't See "Embed Report" Option:

1. **Check your license**: You need Power BI Pro
2. **Check permissions**: You need edit access to the report
3. **Check admin settings**: Your admin might have disabled embedding
4. **Try refreshing**: Sometimes the page needs a refresh

## Need Help?

If you're still having trouble finding the embed option:
1. Share a screenshot of your Power BI interface
2. Check your Power BI license type
3. Contact your Power BI administrator
4. Try accessing the report from a different browser