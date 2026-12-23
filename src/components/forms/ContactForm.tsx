"use client";

import { useState } from "react";
import Button from "../shared/Button";

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setStatus("idle");

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "2c69acf2-6897-4e75-9bff-d33e9654a7c2",
          subject: "New Contact Message - ESV Website",
          from_name: "ESV Website Contact Form",
          name: formData.get("name"),
          email: formData.get("email"),
          subjectMessage: formData.get("subject"),
          message: formData.get("message"),
          botcheck: false,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {status === "success" ? (
        <div
          role="status"
          className="rounded-2xl bg-green-100 px-5 py-4 font-sans text-sm font-semibold text-green-700"
        >
          Thank you. Your message has been sent successfully.
        </div>
      ) : null}

      {status === "error" ? (
        <div
          role="alert"
          className="rounded-2xl bg-red-100 px-5 py-4 font-sans text-sm font-semibold text-red-700"
        >
          Something went wrong. Please try again or email info@esvvolunteers.org
        </div>
      ) : null}

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Name
        <input
          type="text"
          name="name"
          required
          placeholder="Your name"
          className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green"
        />
      </label>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Email
        <input
          type="email"
          name="email"
          required
          placeholder="you@example.com"
          className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green"
        />
      </label>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Subject
        <select
          name="subject"
          required
          defaultValue=""
          className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green"
        >
          <option value="" disabled>
            Select a subject
          </option>
          <option value="General">General</option>
          <option value="Collaboration">Collaboration</option>
          <option value="Volunteer">Volunteer</option>
          <option value="Donation">Donation</option>
        </select>
      </label>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Message
        <textarea
          name="message"
          required
          rows={6}
          placeholder="How would you like to connect with ESV?"
          className="resize-y rounded-xl border border-army-green/20 bg-white px-4 py-3 font-sans text-base font-normal outline-none focus:border-army-green"
        />
      </label>

      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
        {loading ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}
