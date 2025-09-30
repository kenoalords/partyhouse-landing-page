"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  LeadFormValues,
  leadFieldOptions,
  leadSchema,
} from "@/lib/schemas/lead";

const {
  cityOptions,
  propertyOptions,
  allowsPartyOptions,
  expectedRateOptions,
  guestSourceOptions,
  numberOfApartmentsOptions,
} = leadFieldOptions;

export default function Home() {
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      city: cityOptions[0],
      propertyType: propertyOptions[0],
      allowsParties: allowsPartyOptions[0],
      guestSource: guestSourceOptions[0],
      numberOfApartments: numberOfApartmentsOptions[0],
    },
  });

  const onSubmit = async (data: LeadFormValues) => {
    try {
      // Get Facebook browser ID and click ID for CAPI
      const getFacebookIds = () => {
        if (typeof window === "undefined") return {};

        // Get fbp from cookie
        const fbpCookie = document.cookie
          .split("; ")
          .find((row) => row.startsWith("_fbp="));
        const fbp = fbpCookie ? fbpCookie.split("=")[1] : undefined;

        // Get fbc from URL parameters (if available)
        const urlParams = new URLSearchParams(window.location.search);
        const fbc = urlParams.get("fbclid")
          ? `fb.1.${Date.now()}.${urlParams.get("fbclid")}`
          : undefined;

        return { fbp, fbc };
      };

      const facebookIds = getFacebookIds();

      const response = await fetch("/api/lead", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          ...facebookIds,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        console.error("API Error:", errorBody);
        throw new Error(
          errorBody?.message ||
            "We couldn't submit your details. Please try again."
        );
      }

      const result = await response.json();
      console.log("Form submitted successfully:", result);

      // Track form submission event for analytics
      if (typeof window !== "undefined") {
        // Google Analytics tracking
        if (window.gtag) {
          window.gtag("event", "form_submit", {
            event_category: "lead_generation",
            event_label: "early_host_program",
            value: 1,
          });
        }

        // Facebook Pixel tracking
        if (window.fbq) {
          window.fbq("track", "Lead", {
            content_name: "Early Host Program Registration",
            content_category: "lead_generation",
            value: 1,
            currency: "NGN",
          });
        }
      }

      reset();
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Form submission error:", error);

      // More user-friendly error messages
      let errorMessage = "Something went wrong. Please try again.";

      if (error instanceof Error) {
        if (error.message.includes("fetch")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (
          error.message.includes("validation") ||
          error.message.includes("Invalid")
        ) {
          errorMessage = "Please check your form inputs and try again.";
        } else {
          errorMessage = error.message;
        }
      }

      alert(errorMessage);
    }
  };

  return (
    <div className="relative min-h-screen bg-white">
      <main className="relative mx-auto flex w-full  flex-col text-slate-900">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-slate-50 to-blue-50 px-6 py-20 sm:px-10 lg:px-16 lg:py-32">
          <Image
            src="/ikoyi.jpg"
            alt="Hero Background"
            fill
            className="absolute inset-0 w-full h-full object-cover opacity-[0.05]"
          />
          <div className="grid gap-16 lg:grid-cols-2 lg:items-center z-20 relative">
            <div className="flex flex-col gap-8">
              <div className="pb-8">
                <Image
                  src="/logo.png"
                  alt="PartyHouse Logo"
                  width={180}
                  height={240}
                />
              </div>
              <div className="inline-flex items-center gap-2 self-start rounded-full bg-blue-100 px-4 py-2 md:text-sm text-xs font-medium text-blue-800">
                <svg
                  className="h-4 w-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path
                    fillRule="evenodd"
                    d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Early Host Program
                <span className="font-bold"> Lagos Premium Properties</span>
              </div>

              <h1 className="text-5xl font-black tracking-tight leading-tight text-slate-900 lg:text-6xl">
                Turn Your Short Let Apartment Into a{" "}
                <span className="text-orange-600 border-b-4 border-orange-600">
                  Money Making
                </span>{" "}
                Machine
              </h1>
              <h3 className="text-xl leading-relaxed text-slate-600 lg:text-2xl">
                We Bring You Paying Party Guests, You Keep the Profits
              </h3>

              <p className="text-base leading-relaxed text-slate-600 lg:text-base">
                Earn premium income from short party stays. We handle marketing,
                guest vetting, damages, and payments. You only pay a commission
                when you earn.
              </p>

              <div className="flex flex-wrap gap-4 text-slate-700">
                {[
                  { icon: "✓", label: "Verified guests only" },
                  { icon: "✓", label: "Damage protection" },
                  { icon: "✓", label: "Secure payouts" },
                ].map((feature) => (
                  <div key={feature.label} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-xs font-semibold text-green-700">
                      {feature.icon}
                    </span>
                    <span className="text-sm font-medium">{feature.label}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-4 sm:flex-row">
                <button
                  onClick={() => {
                    // Track CTA click for analytics
                    if (typeof window !== "undefined" && window.gtag) {
                      window.gtag("event", "click", {
                        event_category: "engagement",
                        event_label: "hero_cta_button",
                      });
                    }

                    const formSection = document.getElementById("lead-form");
                    formSection?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }}
                  className="group inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 md:px-8 px-4 py-4 text-lg font-semibold text-white transition-all hover:bg-blue-700 hover:shadow-lg"
                >
                  List Your Property Today (Free)
                  <svg
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </button>

                <p></p>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-2xl bg-gradient-to-r from-blue-200 to-purple-200 opacity-20 blur-lg"></div>
              <div className="relative overflow-hidden rounded-2xl bg-white shadow-2xl">
                <Image
                  className="h-96 w-full object-cover lg:h-[500px]"
                  src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1600&auto=format&fit=crop"
                  alt="Luxury Lagos apartment perfect for events"
                  width={800}
                  height={600}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                  <div className="grid grid-cols-3 gap-4 text-white">
                    {[
                      { label: "Avg. Payout", value: "₦485k", trend: "+12%" },
                      { label: "Bookings/Month", value: "6", trend: "+24%" },
                      {
                        label: "Damage Claims",
                        value: "0%",
                        trend: "Best in class",
                      },
                    ].map((stat) => (
                      <div key={stat.label} className="text-center">
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <div className="text-xs opacity-90">{stat.label}</div>
                        <div className="text-xs text-green-300">
                          {stat.trend}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="bg-white px-6 py-20 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <div className="text-center">
              <h2 className="text-3xl font-black text-slate-900 lg:text-4xl">
                How Partyhouse Works
              </h2>
              <p className="mt-4 text-xl text-slate-600">
                Launch your listing in days, not months. We handle everything
                from marketing to payments.
              </p>
            </div>

            <div className="mt-16 grid gap-8 lg:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "List Your Property",
                  description:
                    "Share photos, set party-friendly rules, and tell us your ideal guests. Our team helps optimize your listing for maximum bookings.",
                  icon: (
                    <svg
                      className="h-8 w-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2V5a2 2 0 012-2h14a2 2 0 012 2v2"
                      />
                    </svg>
                  ),
                },
                {
                  step: "02",
                  title: "We Bring The Guests",
                  description:
                    "Your listing goes live across our verified network. Every guest is ID-checked and interviewed before booking.",
                  icon: (
                    <svg
                      className="h-8 w-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  ),
                },
                {
                  step: "03",
                  title: "You Get Paid",
                  description:
                    "Secure deposits and escrow payouts mean you only pay commission once the event ends successfully.",
                  icon: (
                    <svg
                      className="h-8 w-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  ),
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="relative p-4 bg-slate-50 rounded-lg"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                      {item.icon}
                    </div>
                    <div className="mt-6">
                      <div className="text-sm font-bold uppercase tracking-wider text-blue-600">
                        Step {item.step}
                      </div>
                      <h3 className="mt-2 text-xl font-black text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-4 text-slate-600">{item.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits & Social Proof Section */}
        <section className="bg-slate-50 px-6 py-20 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <div className="text-center">
              <h2 className="text-3xl font-black text-slate-900 lg:text-4xl">
                Why Property Owners Love Us
              </h2>
              <p className="mt-4 text-xl text-slate-600">
                Join 50+ Lagos property owners already earning through our
                platform.
              </p>
            </div>

            <div className="mt-16 grid gap-8 lg:grid-cols-2 lg:gap-16">
              <div className="grid gap-6">
                {[
                  {
                    title: "Guaranteed Safe Payments",
                    description:
                      "Funds stay in escrow until the event ends—no fake transfers or bounced payments. Every transaction is secured.",
                    icon: (
                      <svg
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    ),
                  },
                  {
                    title: "Damage Protection Included",
                    description:
                      "Every booking includes a mandatory security deposit.",
                    icon: (
                      <svg
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16l3-1m-3 1l-3-1"
                        />
                      </svg>
                    ),
                  },
                  {
                    title: "Verified Guests Only",
                    description:
                      "We run BVN/NIN checks, interview all hosts, and maintain a blacklist of problematic guests.",
                    icon: (
                      <svg
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    ),
                  },
                  {
                    title: "Premium Support Services",
                    description:
                      "Need vetted cleaners, security, or event coordination? Our vetted team keeps your property pristine.",
                    icon: (
                      <svg
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    ),
                  },
                ].map((benefit) => (
                  <div key={benefit.title} className="flex gap-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                      {benefit.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">
                        {benefit.title}
                      </h3>
                      <p className="mt-2 text-slate-600">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-white p-8 shadow-lg">
                <div className="text-center">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600">
                    32
                  </div>
                  <h3 className="mt-4 text-xl font-black text-slate-900">
                    Early Hosts Already Registered
                  </h3>
                  <p className="mt-2 text-slate-600">
                    Join other Lagos property owners preparing for launch
                  </p>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4 relative overflow-hidden">
                    <span className="text-sm text-slate-600 font-bold">
                      Average Monthly Earnings
                    </span>
                    <span className="font-semibold text-slate-900">₦850k</span>
                    <span className="absolute bottom-0 left-0 w-[99%] h-1 bg-orange-600 rounded-full"></span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4 relative overflow-hidden">
                    <span className="text-sm text-slate-600 font-bold">
                      Booking Success Rate
                    </span>
                    <span className="font-semibold text-slate-900">94%</span>
                    <span className="absolute bottom-0 left-0 w-[94%] h-1 bg-orange-600 rounded-full"></span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4 relative overflow-hidden">
                    <span className="text-sm text-slate-600 font-bold">
                      Damage Incidents
                    </span>
                    <span className="font-semibold text-orange-600">0%</span>
                    <span className="absolute bottom-0 left-0 w-[10%] h-1 bg-orange-600 rounded-full"></span>
                  </div>
                </div>

                <div className="mt-8">
                  <p className="text-sm text-slate-500">
                    Trusted payment partners:
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-6">
                    <Image
                      src="/flutterwave.png"
                      alt="Flutterwave"
                      width={100}
                      height={36}
                      className="md:h-10 h-6 w-auto"
                    />
                    <Image
                      src="/paystack.png"
                      alt="Paystack"
                      width={80}
                      height={24}
                      className="md:h-6 h-4 w-auto"
                    />
                    <Image
                      src="/opay.jpg"
                      alt="Opay"
                      width={80}
                      height={24}
                      className="md:h-12 h-8 w-auto"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Lead Form Section */}
        <section
          id="lead-form"
          className="bg-slate-900 px-6 py-20 sm:px-10 lg:px-16"
        >
          <div className="mx-auto max-w-7xl">
            <div className="text-center text-white">
              <h2 className="text-3xl font-black lg:text-4xl">
                Join Our Early Host Program
              </h2>
              <p className="mt-4 text-xl opacity-90">
                Be among the first 50 property owners to get priority placement
                when we launch
              </p>
            </div>

            <div className="mt-12 grid gap-12 lg:grid-cols-2">
              <div className="text-white">
                <h3 className="text-xl font-black">What You Get:</h3>
                <ul className="mt-6 space-y-4">
                  {[
                    "Free listing with premium placement",
                    "Priority onboarding for Lagos properties",
                    "Dedicated account manager",
                    "First 3 bookings commission-free",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <svg
                        className="mt-0.5 h-5 w-5 text-blue-200"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 rounded-lg bg-orange-600 p-6">
                  <h4 className="font-semibold">Early Host Benefits</h4>
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Commission Rate</span>
                      <span className="font-semibold">
                        12.5% (vs 25% standard)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Setup Fee</span>
                      <span className="font-semibold">
                        ₦0 (vs ₦25k standard)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Marketing Support</span>
                      <span className="font-semibold">Premium featured</span>
                    </div>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="rounded-2xl bg-white p-8 shadow-xl"
              >
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      Get Started in 2 Minutes
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Tell us about your property to join the early host program
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <ModernField
                      label="Full Name"
                      error={errors.fullName?.message}
                    >
                      <input
                        type="text"
                        {...register("fullName")}
                        placeholder="Enter your full name"
                        className="modern-input"
                      />
                    </ModernField>
                    <ModernField
                      label="Phone Number"
                      error={errors.phone?.message}
                    >
                      <input
                        type="tel"
                        inputMode="tel"
                        {...register("phone")}
                        placeholder="+234 (WhatsApp preferred)"
                        className="modern-input"
                      />
                    </ModernField>
                  </div>

                  <ModernField
                    label="Email Address"
                    error={errors.email?.message}
                  >
                    <input
                      type="email"
                      {...register("email")}
                      placeholder="your.email@example.com"
                      className="modern-input"
                    />
                  </ModernField>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <ModernField label="City" error={errors.city?.message}>
                      <select {...register("city")} className="modern-input">
                        {cityOptions.map((city) => (
                          <option key={city}>{city}</option>
                        ))}
                      </select>
                    </ModernField>
                    <ModernField
                      label="Property Type"
                      error={errors.propertyType?.message}
                    >
                      <select
                        {...register("propertyType")}
                        className="modern-input"
                      >
                        {propertyOptions.map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </select>
                    </ModernField>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <ModernField
                      label="Allow Parties?"
                      error={errors.allowsParties?.message}
                    >
                      <select
                        {...register("allowsParties")}
                        className="modern-input"
                      >
                        {allowsPartyOptions.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </ModernField>
                    <ModernField
                      label="Number of Apartments"
                      error={errors.numberOfApartments?.message}
                    >
                      <select
                        {...register("numberOfApartments")}
                        className="modern-input"
                      >
                        {numberOfApartmentsOptions.map((number) => (
                          <option key={number}>{number}</option>
                        ))}
                      </select>
                    </ModernField>
                  </div>

                  <ModernField
                    label="Expected Daily Rate"
                    error={errors.expectedRate?.message}
                  >
                    <select
                      {...register("expectedRate")}
                      className="modern-input"
                    >
                      {expectedRateOptions.map((range) => (
                        <option key={range}>{range}</option>
                      ))}
                    </select>
                  </ModernField>

                  <ModernField
                    label="Any Concerns About Hosting Parties?"
                    error={errors.concerns?.message}
                  >
                    <textarea
                      {...register("concerns")}
                      placeholder="Share your concerns about security, noise, damages, etc."
                      rows={3}
                      className="modern-input resize-none"
                    />
                  </ModernField>

                  <ModernField
                    label="How Do You Currently Find Guests?"
                    error={errors.guestSource?.message}
                  >
                    <select
                      {...register("guestSource")}
                      className="modern-input"
                    >
                      {guestSourceOptions.map((source) => (
                        <option key={source}>{source}</option>
                      ))}
                    </select>
                  </ModernField>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <label className="flex items-start gap-3 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        {...register("consent")}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span>
                        I&apos;m interested in earning from party bookings and
                        want to be contacted when PartyHouse launches in Lagos.
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="mt-2 text-sm text-red-600">
                        {errors.consent.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-lg bg-orange-600 px-6 py-4 text-lg font-semibold text-white transition-all hover:bg-orange-700 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="h-5 w-5 animate-spin"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                        Submitting...
                      </span>
                    ) : (
                      "Join Early Host Program"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-slate-900 px-6 py-20 text-white sm:px-10 lg:px-16">
          <div className="mx-auto max-w-4xl">
            <div className="text-center">
              <h2 className="text-3xl font-black lg:text-4xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-xl text-slate-300">
                Everything you need to know about hosting with PartyHouse
              </p>
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-2">
              <div>
                <h3 className="text-xl font-black text-blue-400">
                  Zero Risk, Commission-Only Model
                </h3>
                <p className="mt-2 text-slate-300">
                  Free to list, no upfront costs. We only earn when you earn
                  from successful bookings.
                </p>
              </div>

              <div className="space-y-6">
                {[
                  {
                    question: "What if guests damage my property?",
                    answer:
                      "Every booking includes a mandatory ₦50k-₦200k security deposit.",
                  },
                  {
                    question: "What if nobody books my property?",
                    answer:
                      "Listing is completely free. No monthly fees, no setup costs. You risk nothing by joining our platform.",
                  },
                  {
                    question: "How and when do I get paid?",
                    answer:
                      "Payments are released within 24 hours after successful events via bank transfer, less our 10-15% commission.",
                  },
                  {
                    question: "How do you verify guests?",
                    answer:
                      "Every guest provides government ID, undergoes phone verification, and signs a legally binding rental agreement.",
                  },
                ].map((item) => (
                  <div
                    key={item.question}
                    className="border-l-4 border-blue-500 pl-4"
                  >
                    <h4 className="font-black">{item.question}</h4>
                    <p className="mt-2 text-sm text-slate-300">{item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="relative max-w-md w-full bg-white rounded-2xl shadow-2xl">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            <div className="p-8 text-center">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Welcome to PartyHouse! 🎉
              </h3>

              <p className="text-gray-600 mb-6">
                Thank you for joining our Early Host Program. We&apos;ve
                received your details and will contact you when your property is
                ready to be listed.
              </p>

              <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
                <h4 className="font-semibold text-blue-900 mb-2">
                  What happens next:
                </h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Our team will call you to discuss your property</li>
                  <li>
                    • We&apos;ll help optimize your listing for maximum bookings
                  </li>
                  <li>• You&apos;ll get priority placement when we launch</li>
                </ul>
              </div>

              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Got it, thanks!
              </button>
            </div>
          </div>
        </div>
      )}
      <style jsx global>{`
        .modern-input {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          background: white;
          color: #1f2937;
          transition: border-color 0.15s ease-in-out,
            box-shadow 0.15s ease-in-out;
        }

        .modern-input:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .modern-input::placeholder {
          color: #9ca3af;
        }
      `}</style>
    </div>
  );
}

// Legacy field component - keeping for potential future use
// type FieldProps = {
//   label: string;
//   description?: string;
//   error?: string;
//   children: React.ReactNode;
// };

// function Field({ label, description, error, children }: FieldProps) {
//   return (
//     <label className="flex flex-col gap-2 text-sm text-slate-200">
//       <span className="text-sm font-semibold text-white">{label}</span>
//       {description && (
//         <span className="text-xs text-slate-400">{description}</span>
//       )}
//       {children}
//       {error && <span className="text-xs text-rose-300">{error}</span>}
//     </label>
//   );
// }

type ModernFieldProps = {
  label: string;
  error?: string;
  children: React.ReactNode;
};

function ModernField({ label, error, children }: ModernFieldProps) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
