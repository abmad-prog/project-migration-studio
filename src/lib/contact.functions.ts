import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().pipe(z.email()),
  message: z.string().trim().min(10).max(2000),
});

const safe = (v: string): string => v.replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export const submitContactMessage = createServerFn({ method: "POST" })
  .validator((input: { name: string; email: string; message: string }) =>
    contactSchema.parse(input),
  )
  .handler(async ({ data }): Promise<{ ok: boolean; emailed: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({
      name: data.name,
      email: data.email,
      message: data.message,
    });
    if (error !== null) {
      throw new Error("Could not save your message. Please try again.");
    }

    const brevoKey = process.env["BREVO_API_KEY"];
    if (brevoKey !== undefined && brevoKey.trim() !== "") {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: "MEGA Marketplace", email: "developer.hussain125@gmail.com" },
          to: [{ email: "developer.hussain125@gmail.com" }],
          subject: `MEGA Marketplace Contact: ${safe(data.name)}`,
          htmlContent: `<p><strong>Name:</strong> ${safe(data.name)}</p><p><strong>Email:</strong> ${safe(data.email)}</p><p>${safe(data.message)}</p>`,
        }),
      });
      return { ok: true, emailed: res.ok };
    }

    return { ok: true, emailed: false };
  });
