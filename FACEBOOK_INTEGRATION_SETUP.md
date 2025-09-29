# Facebook Pixel & Conversions API Integration

This project includes both client-side Facebook Pixel tracking and server-side Conversions API (CAPI) for comprehensive event tracking.

## Setup Instructions

### 1. Facebook Pixel Configuration

1. Add your Facebook Pixel ID to your environment variables:

   ```bash
   NEXT_PUBLIC_FB_PIXEL_ID=1501624227541765
   ```

2. The pixel will automatically load and track:
   - **PageView** events on all pages
   - **Lead** events when forms are submitted
   - **Click** events on CTA buttons

### 2. Facebook Conversions API (CAPI) Setup

1. **Generate Access Token:**

   - Go to Facebook Business Manager
   - Navigate to Events Manager → Your Pixel → Settings → Conversions API
   - Generate a new access token

2. **Add to Environment Variables:**

   ```bash
   FB_CAPI_ACCESS_TOKEN=your-access-token-here
   ```

3. **Server-side Event Tracking:**
   - Lead events are automatically sent to Facebook via CAPI
   - Includes user data (email, phone, name) for better matching
   - Includes browser identifiers (fbp, fbc) for deduplication
   - Uses proper CustomData class for reliable event tracking
   - Facebook IDs are extracted before Zod validation to maintain schema integrity

## Features

### Client-side Tracking (Facebook Pixel)

- ✅ Automatic PageView tracking
- ✅ Lead conversion tracking
- ✅ CTA button click tracking
- ✅ TypeScript support

### Server-side Tracking (CAPI)

- ✅ Lead event with user data
- ✅ Browser ID deduplication (fbp/fbc)
- ✅ IP address and user agent tracking
- ✅ Error handling (doesn't break main flow)

## Event Data Structure

### Lead Event Data

```json
{
  "event_name": "Lead",
  "user_data": {
    "email": "user@example.com",
    "phone": "+234...",
    "first_name": "John",
    "last_name": "Doe",
    "client_ip_address": "...",
    "client_user_agent": "...",
    "fbp": "...",
    "fbc": "..."
  },
  "custom_data": {
    "content_name": "Early Host Program Registration",
    "content_category": "lead_generation",
    "value": 1,
    "currency": "NGN"
  }
}
```

## Verification

1. **Test Pixel Loading:**

   - Install Facebook Pixel Helper Chrome extension
   - Visit the site and verify pixel fires

2. **Test CAPI Events:**
   - Check Facebook Events Manager
   - Look for server events in the Test Events tool

## Privacy & Compliance

- Events only track with user consent
- Personal data is hashed before sending to Facebook
- GDPR/CCPA compliant implementation
- Graceful fallback if Facebook services are unavailable
