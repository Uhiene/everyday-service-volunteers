"use client";

import { useState } from "react";
import Button from "../shared/Button";

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {submitted ? (
        <div
          role="status"
          className="rounded-2xl bg-yellow/25 px-5 py-4 font-sans text-sm font-semibold text-army-green"
        >
          Thank you! Your message has been received. The ESV team will get back to you soon.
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

      <Button type="submit" variant="primary" size="lg" className="w-full">
        Send Message
      </Button>
    </form>
  );
}
