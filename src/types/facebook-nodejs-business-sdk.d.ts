declare module "facebook-nodejs-business-sdk" {
  export class UserData {
    setEmail(email: string): UserData;
    setPhone(phone: string): UserData;
    setFirstName(firstName: string): UserData;
    setLastName(lastName: string): UserData;
    setClientIpAddress(ip: string): UserData;
    setClientUserAgent(userAgent: string): UserData;
    setFbp(fbp: string): UserData;
    setFbc(fbc: string): UserData;
  }

  export class CustomData {
    setValue(value: number): CustomData;
    setCurrency(currency: string): CustomData;
    setContentName(name: string): CustomData;
    setContentCategory(category: string): CustomData;
    setContentType(type: string): CustomData;
  }

  export class ServerEvent {
    setEventName(name: string): ServerEvent;
    setEventTime(time: number): ServerEvent;
    setUserData(userData: UserData): ServerEvent;
    setEventSourceUrl(url: string): ServerEvent;
    setActionSource(source: string): ServerEvent;
    setCustomData(data: CustomData): ServerEvent;
  }

  export class EventRequest {
    constructor(accessToken: string, pixelId: string);
    setEvents(events: ServerEvent[]): EventRequest;
    execute(): Promise<{ events_received: number; messages: string[] }>;
  }
}
