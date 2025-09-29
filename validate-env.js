#!/usr/bin/env node

// Validate Google Sheets environment variables
console.log("🔍 Validating Google Sheets Environment Variables...\n");

const requiredVars = [
  "GOOGLE_SERVICE_ACCOUNT_EMAIL",
  "GOOGLE_SERVICE_ACCOUNT_KEY",
  "GOOGLE_SHEETS_SPREADSHEET_ID",
];

let hasErrors = false;

// Check if .env.local exists
const fs = require("fs");
const path = require("path");
const envPath = path.join(process.cwd(), ".env.local");

if (!fs.existsSync(envPath)) {
  console.log("❌ .env.local file not found");
  console.log("   Create .env.local file in your project root");
  hasErrors = true;
} else {
  console.log("✅ .env.local file found");

  // Load environment variables
  require("dotenv").config({ path: envPath });
}

console.log("\n📋 Environment Variables Check:");

requiredVars.forEach((varName) => {
  const value = process.env[varName];

  if (!value) {
    console.log(`❌ ${varName}: Missing`);
    hasErrors = true;
  } else {
    console.log(`✅ ${varName}: Present`);

    // Specific validations
    if (varName === "GOOGLE_SERVICE_ACCOUNT_EMAIL") {
      if (!value.includes("@") || !value.includes(".iam.gserviceaccount.com")) {
        console.log(
          `   ⚠️  Email format looks suspicious. Should end with .iam.gserviceaccount.com`
        );
      }
    }

    if (varName === "GOOGLE_SERVICE_ACCOUNT_KEY") {
      if (!value.includes("BEGIN PRIVATE KEY")) {
        console.log(
          `   ⚠️  Private key format looks suspicious. Should contain BEGIN PRIVATE KEY`
        );
      }
      if (value.includes("\\n") && !value.includes("\n")) {
        console.log(
          `   ⚠️  Private key may need \\n converted to actual newlines`
        );
      }
    }

    if (varName === "GOOGLE_SHEETS_SPREADSHEET_ID") {
      if (value.length < 20) {
        console.log(
          `   ⚠️  Spreadsheet ID seems too short. Should be ~44 characters`
        );
      }
    }
  }
});

console.log("\n🎯 Quick Setup Guide:");
console.log("1. Go to https://console.cloud.google.com/");
console.log("2. Enable Google Sheets API");
console.log("3. Create a Service Account");
console.log("4. Download JSON key file");
console.log("5. Share your Google Sheet with the service account email");
console.log("6. Copy values to .env.local");

if (hasErrors) {
  console.log("\n❌ Issues found. Please fix the above errors.");
  process.exit(1);
} else {
  console.log("\n✅ All environment variables look good!");
  process.exit(0);
}
