import "server-only";
import { site } from "@/content/site";
import type { Enquiry } from "./enquiry";

/** Sends one enquiry by email through Resend. Never logs what the customer wrote. */
export async function sendEnquiry(enquiry: Enquiry, id: string): Promise<boolean> {
  const { RESEND_API_KEY: key, ENQUIRY_TO: to, ENQUIRY_FROM: from, ENQUIRY_DRY_RUN: dryRun, VERCEL_ENV } = process.env;

  // For local work and tests: everything runs except the email itself.
  if (dryRun === "1" && VERCEL_ENV !== "production") return true;

  if (!key || !to || !from) {
    console.error("Enquiry not sent: RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM must all be set.");
    return false;
  }

  const oneLine = (text: string) => text.replace(/\s+/g, " ");
  const lines = [
    `From: ${enquiry.from}`,
    `To: ${enquiry.to}`,
    `Service: ${enquiry.service}`,
    "",
    `Name: ${oneLine(enquiry.name)}`,
    ...(enquiry.company ? [`Company: ${oneLine(enquiry.company)}`] : []),
    `Phone: ${enquiry.phone}`,
    `Email: ${enquiry.email}`,
    "",
    "What needs moving:",
    enquiry.details,
    "",
    "Reply to this email to answer the customer.",
    `Sent from ${site.url}`,
  ];

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // Resend sends an email with the same key only once, so a double press is harmless.
        "Idempotency-Key": `enquiry-${id}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: enquiry.email,
        subject: `Quote request: ${enquiry.from} to ${enquiry.to}, ${oneLine(enquiry.name)}`,
        text: lines.join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!response.ok) console.error(`Enquiry not sent: Resend answered ${response.status}.`);
    return response.ok;
  } catch (error) {
    console.error("Enquiry not sent:", error instanceof Error ? error.name : "unknown error");
    return false;
  }
}
