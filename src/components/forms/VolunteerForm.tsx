"use client";

import { useState } from "react";
import Button from "../shared/Button";

export default function VolunteerForm() {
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
          access_key: "f5890213-9c22-4f14-8610-2ae57533d58e",
          subject: "New Volunteer Application - ESV Website",
          from_name: "ESV Website Volunteer Form",
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          location: formData.get("location"),
          skills: formData.get("skills"),
          availability: formData.get("availability"),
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
        <div role="status" className="rounded-2xl bg-green-100 px-5 py-4 font-sans text-sm font-semibold text-green-700">
          Thank you. Your message has been sent successfully.
        </div>
      ) : null}

      {status === "error" ? (
        <div role="alert" className="rounded-2xl bg-red-100 px-5 py-4 font-sans text-sm font-semibold text-red-700">
          Something went wrong. Please try again or email info@esvvolunteers.org
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
          Full name
          <input
            type="text"
            name="name"
            required
            placeholder="Your full name"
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
          Phone number
          <input
            type="tel"
            name="phone"
            required
            placeholder="+234 000 000 0000"
            className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green"
          />
        </label>

        <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
          Location
          <input
            type="text"
            name="location"
            required
            placeholder="Your area or city"
            className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green"
          />
        </label>
      </div>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Skills or areas of interest
        <input
          type="text"
          name="skills"
          required
          placeholder="For example: logistics, teaching, photography, food support"
          className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green"
        />
      </label>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Availability
        <select
          name="availability"
          required
          defaultValue=""
          className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green"
        >
          <option value="" disabled>Select availability</option>
          <option value="Weekdays">Weekdays</option>
          <option value="Weekends">Weekends</option>
          <option value="Evenings">Evenings</option>
          <option value="Flexible">Flexible</option>
        </select>
      </label>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Message
        <textarea
          name="message"
          rows={5}
          placeholder="Tell us why you want to volunteer and how you can help"
          className="resize-y rounded-xl border border-army-green/20 bg-white px-4 py-3 font-sans text-base font-normal outline-none focus:border-army-green"
        />
      </label>

      <Button type="submit" variant="donate" size="lg" className="w-full" disabled={loading}>
        {loading ? "Sending..." : "Submit Volunteer Application"}
      </Button>
    </form>
  );
}
