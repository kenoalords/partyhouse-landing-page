#!/usr/bin/env node

// Test Google Sheets connection
require("dotenv").config({ path: ".env.local" });

async function testGoogleSheets() {
  console.log("🧪 Testing Google Sheets Connection...\n");

  try {
    // Import after loading env vars
    const { google } = require("googleapis");

    console.log("Creating test client...");
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });

    console.log("1. Google Sheets client created successfully");

    console.log("\n2. Testing basic API access...");
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;

    if (!spreadsheetId) {
      throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID not set");
    }

    // Test basic sheet access
    const response = await sheets.spreadsheets.get({
      spreadsheetId: spreadsheetId,
    });

    console.log(
      "✅ Successfully accessed spreadsheet:",
      response.data.properties.title
    );

    console.log("\n3. Testing row append...");
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: "Leads",
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [
          [
            new Date().toISOString(),
            "Test User",
            "+234123456789",
            "test@example.com",
            "Lagos",
            "Apartment",
            "Yes",
            "₦100,000 - ₦200,000",
            "Testing the connection",
            "Airbnb",
            "Yes",
          ],
        ],
      },
    });

    console.log("✅ Test row added successfully!");
    console.log("\n🎉 All tests passed! Google Sheets integration is working.");
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
    console.error("\nFull error:", error);

    console.log("\n🔧 Troubleshooting tips:");
    console.log("1. Make sure .env.local exists with correct values");
    console.log(
      "2. Verify Google Sheets API is enabled in Google Cloud Console"
    );
    console.log("3. Check that service account email has access to the sheet");
    console.log("4. Ensure private key format is correct (with \\n newlines)");

    process.exit(1);
  }
}

testGoogleSheets();
