# Google Sheets API Setup Guide

## Step 1: Enable Google Sheets API in Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create a new one)
3. Navigate to **APIs & Services > Library**
4. Search for "Google Sheets API"
5. Click on "Google Sheets API" and click **ENABLE**

## Step 2: Create Service Account

1. Go to **APIs & Services > Credentials**
2. Click **+ CREATE CREDENTIALS**
3. Select **Service Account**
4. Fill in:
   - Service account name: `partyhouse-sheets`
   - Service account ID: `partyhouse-sheets`
   - Description: `Service account for PartyHouse lead form submissions`
5. Click **CREATE AND CONTINUE**
6. Skip roles for now, click **CONTINUE**
7. Click **DONE**

## Step 3: Generate Service Account Key

1. In **Credentials**, find your new service account
2. Click on the service account email
3. Go to the **KEYS** tab
4. Click **ADD KEY > Create new key**
5. Select **JSON** format
6. Click **CREATE**
7. Save the downloaded JSON file securely

## Step 4: Share Google Sheet with Service Account

1. Open your Google Sheet
2. Click **Share** button
3. Add the service account email (from the JSON file)
4. Give it **Editor** permissions
5. Uncheck "Notify people"
6. Click **Share**

## Step 5: Set Environment Variables

Create `.env.local` file:

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project-id.iam.gserviceaccount.com
GOOGLE_SERVICE_ACCOUNT_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----"
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id-from-url
GOOGLE_SHEETS_TAB_NAME=Leads
```

## Step 6: Test the Integration

Restart your development server and test the form submission.

## Common Issues

- **Permission Denied**: Ensure the service account email has Editor access to your sheet
- **API Not Enabled**: Make sure Google Sheets API is enabled in your project
- **Invalid Credentials**: Check that the private key is properly formatted with \n characters
- **Wrong Spreadsheet ID**: Copy the ID from the URL between `/d/` and `/edit`

## Security Notes

- Never commit the service account JSON file to version control
- Use environment variables for all credentials
- Limit service account permissions to only what's needed
