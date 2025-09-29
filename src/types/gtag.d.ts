declare global {
  interface Window {
    gtag: (
      command: "config" | "event" | "js" | "set",
      targetId: string | Date,
      config?: {
        event_category?: string;
        event_label?: string;
        value?: number;
        [key: string]: unknown;
      }
    ) => void;

    fbq: (
      command: "init" | "track" | "trackCustom",
      eventName: string,
      parameters?: {
        content_name?: string;
        content_category?: string;
        value?: number;
        currency?: string;
        [key: string]: unknown;
      }
    ) => void;
  }
}

export {};
