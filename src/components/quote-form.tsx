"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { submitEnquiry, type EnquiryState } from "@/app/actions";
import { site, type ServiceName } from "@/content/site";
import {
  checkEnquiry,
  emptyEnquiry,
  fieldNames,
  limits,
  NOT_SURE,
  readEnquiry,
  serviceChoices,
  type EnquiryErrors,
  type FieldName,
} from "@/lib/enquiry";
import { useExperience } from "./experience";

const start: EnquiryState = { status: "new", errors: {} };

export function QuoteForm() {
  const shared = useExperience();
  const form = useRef<HTMLFormElement>(null);
  const [state, send, sending] = useActionState(submitEnquiry, start);
  const [typed, setTyped] = useState(() => state.values ?? emptyEnquiry);
  const [browserErrors, setBrowserErrors] = useState<EnquiryErrors | null>(null);
  const [done, setDone] = useState(false);
  const [ticket, setTicket] = useState({ id: "", openedAt: "" });

  // One ticket for each enquiry: the server uses it to send only once.
  const newTicket = () => setTicket({ id: crypto.randomUUID(), openedAt: String(Date.now()) });
  useEffect(() => startTransition(newTicket), []);

  const [seen, setSeen] = useState(state);
  if (seen !== state) {
    setSeen(state);
    setDone(state.status === "sent");
    setBrowserErrors(null);
  }

  const errors = browserErrors ?? state.errors;
  const values = {
    ...typed,
    from: shared.from || typed.from,
    to: shared.to || typed.to,
    service: shared.service || typed.service,
  };

  const change = (name: FieldName, value: string) => {
    if (name === "from") shared.setFrom(value);
    if (name === "to") shared.setTo(value);
    if (name === "service") shared.setService(value === NOT_SURE ? "" : (value as ServiceName));
    setTyped((before) => ({ ...before, [name]: value }));
    if (errors[name]) setBrowserErrors({ ...errors, [name]: undefined });
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    const found = checkEnquiry(readEnquiry(data));
    setBrowserErrors(found);
    const first = fieldNames.find((name) => found[name]);
    if (first) event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    else startTransition(() => send(data));
  };

  const again = () => {
    shared.setService("");
    setTyped((before) => ({ ...before, service: NOT_SURE, details: "" }));
    setDone(false);
    newTicket();
  };

  if (done) return <Sent onAgain={again} />;

  const box = (name: FieldName, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field name={name} label={label} error={errors[name]}>
      <input
        id={name}
        name={name}
        value={values[name]}
        onChange={(event) => change(name, event.target.value)}
        maxLength={limits[name]}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        className="field"
        {...extra}
      />
    </Field>
  );
  const postcode = { autoComplete: "off", autoCapitalize: "characters", spellCheck: false, required: true };

  return (
    <form ref={form} action={send} onSubmit={submit} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {box("from", "Collection postcode", postcode)}
        {box("to", "Delivery postcode", postcode)}
        {box("name", "Name", { autoComplete: "name", required: true })}
        {box("company", "Company (optional)", { autoComplete: "organization" })}
        {box("phone", "Phone", { type: "tel", autoComplete: "tel", required: true })}
        {box("email", "Email", { type: "email", autoComplete: "email", required: true })}
      </div>
      <Field name="service" label="Service" error={errors.service}>
        <select
          id="service"
          name="service"
          value={values.service}
          onChange={(event) => change("service", event.target.value)}
          className="field"
        >
          {serviceChoices.map((choice) => (
            <option key={choice}>{choice}</option>
          ))}
        </select>
      </Field>
      <Field name="details" label="What needs moving?" error={errors.details}>
        <textarea
          id="details"
          name="details"
          rows={4}
          value={values.details}
          onChange={(event) => change("details", event.target.value)}
          maxLength={limits.details}
          placeholder="Goods, size, weight and the date you need"
          required
          aria-invalid={errors.details ? true : undefined}
          aria-describedby={errors.details ? "details-error" : undefined}
          className="field resize-y placeholder:text-[#66758a]"
        />
      </Field>
      {/* A trap for robots. People never see it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="id" value={ticket.id} />
      <input type="hidden" name="openedAt" value={ticket.openedAt} />
      {state.status === "failed" && !sending && (
        <p role="alert" className="rounded-[4px] border-2 border-error px-4 py-3 font-semibold text-error">
          We could not send your enquiry. Nothing you typed is lost. Please try again, or call{" "}
          <a href={site.phone.link} className="underline underline-offset-4">
            {site.phone.text}
          </a>
          .
        </p>
      )}
      <button type="submit" disabled={sending} className="button min-h-[58px]">
        {sending ? "Sending" : "Send enquiry"}
      </button>
      <p className="text-[15px] text-slate">
        We use your details only to answer this enquiry. Read our{" "}
        <Link href="/privacy" className="text-orange-deep underline underline-offset-4 hover:text-navy">
          privacy notice
        </Link>
        .
      </p>
    </form>
  );
}

function Field(props: { name: FieldName; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={props.name} className="mb-1.5 block font-semibold">
        {props.label}
      </label>
      {props.children}
      {props.error && (
        <p id={`${props.name}-error`} className="mt-1.5 text-[15px] font-semibold text-error">
          {props.error}
        </p>
      )}
    </div>
  );
}

function Sent({ onAgain }: { onAgain(): void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <m.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-[26px]" role="status">
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <circle cx="28" cy="28" r="27" fill="#10243F" />
        <path d="M17 29l8 8 15-17" stroke="#F36F21" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h3 ref={heading} tabIndex={-1} className="display mt-5 text-[30px] text-navy outline-none">
        Enquiry sent
      </h3>
      <p className="mt-3 text-slate">
        Thank you. We have your details and will get back to you with a price. If it is urgent, call{" "}
        <a href={site.phone.link} className="font-semibold text-navy underline underline-offset-4">
          {site.phone.text}
        </a>
        .
      </p>
      <button
        type="button"
        onClick={onAgain}
        className="mt-[26px] min-h-12 rounded-[4px] border-2 border-navy px-[22px] text-[16px] font-bold text-navy hover:bg-navy hover:text-white"
      >
        Send another enquiry
      </button>
    </m.div>
  );
}
