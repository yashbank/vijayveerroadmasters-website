// The rules for the quote form. The browser and the server both use this file.
import { services } from "@/content/site";
import { normalisePostcode } from "./postcodes";

export const fieldNames = ["from", "to", "name", "company", "phone", "email", "service", "details"] as const;
export type FieldName = (typeof fieldNames)[number];
export type Enquiry = Record<FieldName, string>;
export type EnquiryErrors = Partial<Record<FieldName, string>>;

export const limits: Record<FieldName, number> = {
  from: 10,
  to: 10,
  name: 100,
  company: 120,
  phone: 30,
  email: 254,
  service: 40,
  details: 2000,
};

export const NOT_SURE = "Not sure yet";
export const serviceChoices: string[] = [NOT_SURE, ...services.map((service) => service.name)];

export const emptyEnquiry: Enquiry = {
  from: "",
  to: "",
  name: "",
  company: "",
  phone: "",
  email: "",
  service: NOT_SURE,
  details: "",
};

/** Reads a submitted form. Anything missing or not text becomes an empty string. */
export function readEnquiry(form: FormData): Enquiry {
  const read = (name: FieldName) => {
    const value = form.get(name);
    return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
  };
  return Object.fromEntries(fieldNames.map((name) => [name, read(name)])) as Enquiry;
}

export function checkEnquiry(enquiry: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};
  const digits = enquiry.phone.replace(/\D/g, "").length;

  if (!enquiry.from) errors.from = "Enter the collection postcode";
  else if (!normalisePostcode(enquiry.from)) errors.from = "Enter a full UK postcode, like M1 1AE";
  if (!enquiry.to) errors.to = "Enter the delivery postcode";
  else if (!normalisePostcode(enquiry.to)) errors.to = "Enter a full UK postcode, like EH1 1BB";
  if (!enquiry.name) errors.name = "Enter your name";
  if (!/^[\d\s+().-]+$/.test(enquiry.phone) || digits < 10 || digits > 15) errors.phone = "Enter a phone number";
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(enquiry.email)) errors.email = "Enter a full email address";
  if (!serviceChoices.includes(enquiry.service)) errors.service = "Choose a service from the list";
  if (!enquiry.details) errors.details = "Tell us what needs moving";

  for (const name of fieldNames) {
    if (enquiry[name].length > limits[name]) errors[name] = `Keep this to ${limits[name]} characters`;
  }
  return errors;
}

/** Tidy postcodes before sending. Call only after checkEnquiry finds no errors. */
export function tidyEnquiry(enquiry: Enquiry): Enquiry {
  return {
    ...enquiry,
    from: normalisePostcode(enquiry.from) ?? enquiry.from,
    to: normalisePostcode(enquiry.to) ?? enquiry.to,
  };
}
