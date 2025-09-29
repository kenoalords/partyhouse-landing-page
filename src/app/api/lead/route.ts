import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { appendRowToSheet } from "@/lib/sheets";
import { leadSchema } from "@/lib/schemas/lead";
import { sendFacebookConversion } from "@/lib/facebook-capi";

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    // Extract Facebook IDs for CAPI (not part of lead schema)
    const { fbp, fbc, ...leadData } = payload;

    // Parse only the lead data with the schema
    const parsed = leadSchema.parse(leadData);

    // Get request headers for CAPI tracking
    const headersList = await headers();
    const userAgent = headersList.get("user-agent") || "";
    const clientIp =
      headersList.get("x-forwarded-for") || headersList.get("x-real-ip") || "";
    const referer = headersList.get("referer") || "https://partyhouse.ng";

    // Check if Google Sheets is configured
    const hasGoogleConfig =
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_KEY &&
      process.env.GOOGLE_SHEETS_SPREADSHEET_ID;

    if (hasGoogleConfig) {
      try {
        // Try to append to Google Sheets
        await appendRowToSheet({
          values: [
            new Date().toISOString(),
            parsed.fullName,
            parsed.phone,
            parsed.email,
            parsed.city,
            parsed.propertyType,
            parsed.allowsParties,
            parsed.numberOfApartments,
            parsed.expectedRate,
            parsed.concerns,
            parsed.guestSource,
            parsed.consent ? "Yes" : "No",
          ],
        });
        console.log("Lead successfully saved to Google Sheets");
      } catch (sheetsError) {
        console.error("Google Sheets error:", sheetsError);
        // Continue execution - we'll log to console as fallback
      }
    } else {
      console.log("Google Sheets not configured. Lead data:", {
        timestamp: new Date().toISOString(),
        fullName: parsed.fullName,
        phone: parsed.phone,
        email: parsed.email,
        city: parsed.city,
        propertyType: parsed.propertyType,
        allowsParties: parsed.allowsParties,
        numberOfApartments: parsed.numberOfApartments,
        expectedRate: parsed.expectedRate,
        concerns: parsed.concerns,
        guestSource: parsed.guestSource,
        consent: parsed.consent,
      });
    }

    // Send Facebook Conversions API event
    try {
      const nameParts = parsed.fullName.split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      await sendFacebookConversion({
        email: parsed.email,
        phone: parsed.phone,
        firstName,
        lastName,
        eventName: "Lead",
        eventSourceUrl: referer,
        userAgent,
        clientIpAddress: clientIp,
        fbp, // Extracted from payload
        fbc, // Extracted from payload
      });
    } catch (capiError) {
      console.error("Facebook CAPI error:", capiError);
      // Continue execution - don't fail the entire request
    }

    return NextResponse.json({
      status: "ok",
      message: "Lead submitted successfully",
    });
  } catch (error) {
    console.error("Lead submission failed", error);

    // Handle Zod validation errors specifically
    if (
      error &&
      typeof error === "object" &&
      "name" in error &&
      error.name === "ZodError"
    ) {
      return NextResponse.json(
        { message: "Invalid form data. Please check your inputs." },
        { status: 422 }
      );
    }

    if (error instanceof Error) {
      return NextResponse.json(
        { message: "Form submission failed. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Unexpected error submitting lead." },
      { status: 500 }
    );
  }
}
