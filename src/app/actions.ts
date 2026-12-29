"use server";

import { headers } from "next/headers";
import { checkEnquiry, readEnquiry, tidyEnquiry, type Enquiry, type EnquiryErrors } from "@/lib/enquiry";
import { tooManyTries } from "@/lib/rate-limit";
import { sendEnquiry } from "@/lib/send-enquiry";

export interface EnquiryState {
  status: "new" | "sent" | "check" | "failed";
  errors: EnquiryErrors;
  /** What was typed, so nothing is lost when sending fails. */
  values?: Enquiry;
}

export async function submitEnquiry(_before: EnquiryState, form: FormData): Promise<EnquiryState> {
  const values = readEnquiry(form);
  const errors = checkEnquiry(values);
  if (Object.keys(errors).length > 0) return { status: "check", errors, values };

  // People never see the trap field and need more than two seconds to fill in the form.
  const trapped = String(form.get("website") ?? "") !== "";
  const openedAt = Number(form.get("openedAt"));
  const tooFast = openedAt > 0 && Date.now() - openedAt < 2000;
  if (trapped || tooFast) return { status: "failed", errors: {}, values };

  const visitor = (await headers()).get("x-real-ip") ?? "unknown";
  if (tooManyTries(visitor)) return { status: "failed", errors: {}, values };

  const id =
    String(form.get("id") ?? "")
      .replace(/[^\w-]/g, "")
      .slice(0, 64) || crypto.randomUUID();
  const sent = await sendEnquiry(tidyEnquiry(values), id);
  return sent ? { status: "sent", errors: {} } : { status: "failed", errors: {}, values };
}
