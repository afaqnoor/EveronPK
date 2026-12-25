"use client";

import { useState } from "react";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/Icons";

const topics = ["Choosing a watch", "My order", "Corporate gifting", "Something else"];

export function ContactForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      noValidate
      className="mt-6 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (message.trim().length < 5) {
          setError("Please write a short message.");
          return;
        }
        setError("");
        const text = `Hi Everon! ${name.trim() ? `This is ${name.trim()}. ` : ""}\nTopic: ${topic}\n\n${message.trim()}`;
        window.open(waLink(text), "_blank", "noopener,noreferrer");
      }}
    >
      <div>
        <label htmlFor="c-name" className="mb-1.5 block text-sm font-semibold">
          Your name <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="c-name" className="field" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <fieldset>
        <legend className="mb-2 block text-sm font-semibold">Topic</legend>
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} className="sr-only" />
              <span className="chip">{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="c-msg" className="mb-1.5 block text-sm font-semibold">
          Message
        </label>
        <textarea
          id="c-msg"
          className="field min-h-32"
          rows={5}
          maxLength={1000}
          value={message}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "c-msg-err" : undefined}
          onChange={(e) => setMessage(e.target.value)}
        />
        {error && (
          <p id="c-msg-err" className="mt-1.5 text-sm text-sale">
            {error}
          </p>
        )}
      </div>
      <button type="submit" className="btn btn-wa w-full sm:w-auto">
        <WhatsAppIcon size={20} /> Send on WhatsApp
      </button>
    </form>
  );
}
