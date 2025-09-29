import {
  CustomData,
  EventRequest,
  ServerEvent,
  UserData,
} from "facebook-nodejs-business-sdk";

interface FacebookConversionData {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  eventName: string;
  eventSourceUrl: string;
  userAgent?: string;
  clientIpAddress?: string;
  fbp?: string; // Facebook browser ID
  fbc?: string; // Facebook click ID
}

export async function sendFacebookConversion(data: FacebookConversionData) {
  // Check if Facebook CAPI is configured
  const accessToken = process.env.FB_CAPI_ACCESS_TOKEN;
  const pixelId = process.env.NEXT_PUBLIC_FB_PIXEL_ID;

  if (!accessToken || !pixelId) {
    console.log("Facebook CAPI not configured. Skipping server-side tracking.");
    return;
  }

  try {
    const userData = new UserData();

    if (data.email) {
      userData.setEmail(data.email);
    }

    if (data.phone) {
      userData.setPhone(data.phone);
    }

    if (data.firstName) {
      userData.setFirstName(data.firstName);
    }

    if (data.lastName) {
      userData.setLastName(data.lastName);
    }

    if (data.clientIpAddress) {
      userData.setClientIpAddress(data.clientIpAddress);
    }

    if (data.userAgent) {
      userData.setClientUserAgent(data.userAgent);
    }

    if (data.fbp) {
      userData.setFbp(data.fbp);
    }

    if (data.fbc) {
      userData.setFbc(data.fbc);
    }

    const serverEvent = new ServerEvent();
    serverEvent.setEventName(data.eventName);
    serverEvent.setEventTime(Math.floor(Date.now() / 1000));
    serverEvent.setUserData(userData);
    serverEvent.setEventSourceUrl(data.eventSourceUrl);
    serverEvent.setActionSource("website");

    // Add custom data for Lead events
    if (data.eventName === "Lead") {
      const customData = new CustomData();
      customData.setValue(1);
      customData.setCurrency("NGN");
      customData.setContentName("Early Host Program Registration");
      customData.setContentCategory("lead_generation");

      serverEvent.setCustomData(customData);
    }

    const eventRequest = new EventRequest(accessToken, pixelId);
    eventRequest.setEvents([serverEvent]);

    const response = await eventRequest.execute();
    console.log("Facebook CAPI event sent successfully:", response);

    return response;
  } catch (error) {
    console.error("Facebook CAPI error:", error);
    // Don't throw error to avoid breaking the main flow
    return null;
  }
}
