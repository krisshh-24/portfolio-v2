"use client";

import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { sendContact, type ContactState } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

const initialState: ContactState = { status: "idle" };

const field =
  "w-full rounded-md border bg-surface-2 px-3 text-md text-fg transition-colors duration-(--duration-fast) placeholder:text-fg-subtle hover:border-line-bright focus-visible:border-fg-subtle aria-invalid:border-err/60";

export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContact, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // Move focus to the first invalid field after a failed submit.
  useEffect(() => {
    if (state.status !== "error" || !state.fieldErrors) return;
    const first = (["name", "email", "message"] as const).find((f) => state.fieldErrors?.[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  const errors = state.fieldErrors ?? {};
  const values = state.status === "error" ? state.values : undefined;

  return (
    <Card className="p-5 md:p-6">
      <form ref={formRef} action={formAction} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" error={errors.name}>
            <input
              id="contact-name"
              name="name"
              autoComplete="name"
              defaultValue={values?.name}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              placeholder="Ada Lovelace"
              className={cn(field, "h-10 border-line-strong")}
            />
          </Field>
          <Field label="Email" name="email" error={errors.email}>
            <input
              id="contact-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              defaultValue={values?.email}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "contact-email-error" : undefined}
              placeholder="you@company.com"
              className={cn(field, "h-10 border-line-strong")}
            />
          </Field>
        </div>
        <Field label="Message" name="message" error={errors.message}>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            autoComplete="off"
            defaultValue={values?.message}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            placeholder="What are you working on?"
            className={cn(field, "resize-y border-line-strong py-2.5")}
          />
        </Field>

        {/* Honeypot: off-screen and skipped by keyboard and assistive tech. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Company
            <input type="text" name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "flex min-h-5 items-center gap-2 text-sm",
              state.status === "success" ? "text-ok" : "text-err",
            )}
          >
            {state.status === "success" ? <CheckCircle2 aria-hidden className="size-4 shrink-0" /> : null}
            {state.status === "error" ? <AlertCircle aria-hidden className="size-4 shrink-0" /> : null}
            {state.message}
          </p>
          <Button type="submit" variant="primary" disabled={pending}>
            <Send aria-hidden />
            {pending ? "Sending…" : "Send message"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="text-sm text-fg-muted">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`contact-${name}-error`} className="mt-1.5 text-xs text-err">
          {error}
        </p>
      ) : null}
    </div>
  );
}
