"use server";

import { Resend } from "resend";
import { z } from "zod";
import { profile } from "@/content/profile";

const schema = z.object({
  name: z.string().trim().min(1, "Please add your name.").max(100, "Keep your name under 100 characters."),
  email: z.email("Enter a valid email address so I can reply.").max(200),
  message: z
    .string()
    .trim()
    .min(10, "A few more words, please (10 characters minimum).")
    .max(5000, "Keep the message under 5,000 characters."),
});

type Field = keyof z.infer<typeof schema>;

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  /** Echoed back on error so the form keeps what the visitor typed. */
  values?: Record<Field, string>;
};

const fallback = `Email me directly at ${profile.email}.`;

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Honeypot: hidden from people, filled in by naive bots. Pretend success.
  if (formData.get("company")) {
    return { status: "success", message: "Thanks, your message is on its way." };
  }

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors: {
        name: errors.name?.[0],
        email: errors.email?.[0],
        message: errors.message?.[0],
      },
      values,
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact form: RESEND_API_KEY is not set.");
    return { status: "error", message: `The form isn't set up yet. ${fallback}`, values };
  }

  const { name, email, message } = parsed.data;
  const safeName = name.replace(/[\r\n]+/g, " ");

  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
    to: process.env.CONTACT_TO_EMAIL ?? profile.email,
    replyTo: email,
    subject: `Portfolio message from ${safeName}`,
    text: `${message}\n\n— ${safeName} <${email}>`,
  });

  if (error) {
    console.error("Contact form: Resend rejected the email.", error);
    return { status: "error", message: `The message couldn't be sent. ${fallback}`, values };
  }

  return { status: "success", message: "Thanks, your message is on its way. I'll reply to the address you gave." };
}
