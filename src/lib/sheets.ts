import { google } from "googleapis";

export const createSheetsClient = () => {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(
    /\\n/g,
    "\n"
  );

  if (!clientEmail || !privateKey) {
    throw new Error(
      "Missing Google Sheets service account credentials. Ensure GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_KEY are set."
    );
  }

  console.log("Debug - Google Sheets setup:");
  console.log(
    "- Service Account Email:",
    clientEmail ? "✓ Present" : "✗ Missing"
  );
  console.log(
    "- Private Key:",
    privateKey ? `✓ Present (${privateKey.length} chars)` : "✗ Missing"
  );
  console.log(
    "- Spreadsheet ID:",
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID ? "✓ Present" : "✗ Missing"
  );

  try {
    console.log("Creating Google Auth JWT client...");

    const auth = new google.auth.JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    console.log("Creating Google Sheets client...");
    const sheets = google.sheets({ version: "v4", auth });

    console.log("✓ Google Sheets client created successfully");
    return sheets;
  } catch (error) {
    console.error("Failed to create Google Sheets client:", error);
    console.error("Error details:", {
      name: error instanceof Error ? error.name : "Unknown",
      message: error instanceof Error ? error.message : "Unknown error",
      type: typeof error,
      stack: error instanceof Error ? error.stack : "No stack",
    });

    // More specific error messages
    if (error instanceof Error) {
      if (error.message.includes("key")) {
        throw new Error(
          "Invalid private key format. Check your GOOGLE_SERVICE_ACCOUNT_KEY environment variable."
        );
      }
      if (error.message.includes("email")) {
        throw new Error(
          "Invalid service account email. Check your GOOGLE_SERVICE_ACCOUNT_EMAIL environment variable."
        );
      }
      throw new Error(
        `Google Sheets client initialization failed: ${error.message}`
      );
    }

    throw new Error(
      "Failed to initialize Google Sheets client. Check your credentials."
    );
  }
};

type AppendRowInput = {
  spreadsheetId?: string;
  sheetName?: string;
  values: (string | number | null)[];
};

export const appendRowToSheet = async ({
  spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
  sheetName = process.env.GOOGLE_SHEETS_TAB_NAME ?? "Leads",
  values,
}: AppendRowInput) => {
  if (!spreadsheetId) {
    throw new Error(
      "Missing Google Sheets spreadsheet ID. Set GOOGLE_SHEETS_SPREADSHEET_ID."
    );
  }

  const sheets = createSheetsClient();

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: sheetName,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [values],
    },
  });
};
