import { z } from "zod";

const allowsPartyOptions = ["Yes", "No", "Maybe"] as const;

const cityOptions = ["Lagos", "Abuja", "Port Harcourt", "Others"] as const;

const propertyOptions = ["Apartment", "Duplex", "Villa", "Others"] as const;

const guestSourceOptions = [
  "Airbnb",
  "WhatsApp",
  "Word-of-mouth",
  "Property site",
  "Other",
] as const;

const expectedRateOptions = [
  "Below ₦250,000",
  "₦250,000 - ₦500,000",
  "₦500,000 - ₦1,000,000",
  "₦1,000,000+",
] as const;

const numberOfApartmentsOptions = ["1", "2-3", "4-5", "6-10", "10+"] as const;

export const leadSchema = z
  .object({
    fullName: z.string().min(2, "Please enter your full name."),
    phone: z
      .string()
      .regex(/^[0-9+()\s-]{9,}$/, "Enter a valid phone or WhatsApp number."),
    email: z.string().email("Enter a valid email address."),
    city: z.enum(cityOptions, {
      message: "Select your city.",
    }),
    propertyType: z.enum(propertyOptions, {
      message: "Select a property type.",
    }),
    allowsParties: z.enum(allowsPartyOptions, {
      message: "Tell us if parties are allowed.",
    }),
    expectedRate: z.enum(expectedRateOptions, {
      message: "Estimate your expected daily rate.",
    }),
    numberOfApartments: z.enum(numberOfApartmentsOptions, {
      message: "Select number of apartments you own.",
    }),
    concerns: z
      .string()
      .min(5, "Share any concerns or write 'none'.")
      .max(500, "Keep within 500 characters."),
    guestSource: z.enum(guestSourceOptions, {
      message: "Select how you find guests.",
    }),
    consent: z.literal(true, {
      message: "Consent is required to join.",
    }),
  })
  .strict();

export type LeadFormValues = z.infer<typeof leadSchema>;

export const leadFieldOptions = {
  allowsPartyOptions,
  cityOptions,
  propertyOptions,
  guestSourceOptions,
  expectedRateOptions,
  numberOfApartmentsOptions,
} as const;
