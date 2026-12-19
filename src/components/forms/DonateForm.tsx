"use client";

import { useState } from "react";
import Button from "../shared/Button";

export default function DonateForm() {
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("Where most needed");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" id="general-donation">
      <fieldset>
        <legend className="mb-3 font-sans text-sm font-semibold text-army-green">
          Choose an amount
        </legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[5000, 10000, 25000, 50000].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmount(String(preset))}
              className={`rounded-xl border px-3 py-3 font-sans text-sm font-semibold transition-colors ${
                amount === String(preset)
                  ? "border-army-green bg-army-green text-white"
                  : "border-army-green/20 bg-white text-army-green hover:border-army-green"
              }`}
            >
              ₦{preset.toLocaleString("en-NG")}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Custom amount (₦)
        <input
          type="number"
          min="100"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Enter amount"
          className="h-12 rounded-xl border border-army-green/20 px-4 font-sans text-base font-normal outline-none focus:border-army-green"
        />
      </label>

      <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-army-green">
        Donation purpose
        <select
          value={purpose}
          onChange={(event) => setPurpose(event.target.value)}
          className="h-12 rounded-xl border border-army-green/20 bg-white px-4 font-sans text-base font-normal outline-none focus:border-army-green"
        >
          <option>Where most needed</option>
          <option>Pad a Girl</option>
          <option>Feed a Widow</option>
          <option>Buy Us Logistics</option>
          <option>Children Support</option>
        </select>
      </label>

      <Button type="submit" variant="donate" size="lg" className="w-full">
        Donate {amount ? `₦${Number(amount).toLocaleString("en-NG")}` : "Now"}
      </Button>
    </form>
  );
}
