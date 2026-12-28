"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface ContactFormProps {
  source: "kontak" | "customer_service";
  title?: string;
  submitLabel?: string;
}

export function ContactForm({
  source,
  title,
  submitLabel,
}: ContactFormProps) {
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const effectiveTitle =
    title || (isEn ? "Send an Official Message" : "Kirim Pesan Resmi");
  const effectiveSubmit = submitLabel || (isEn ? "Send Message" : "Kirim Pesan");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ticketCode, setTicketCode] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isEn ? "Failed to send message." : "Gagal mengirim pesan."));
        return;
      }
      setTicketCode(data.ticket_code || (isEn ? "SENT" : "TERKIRIM"));
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setError(
        isEn
          ? "Connection interrupted. Please try again in a moment."
          : "Koneksi terganggu. Silakan coba beberapa saat lagi."
      );
    } finally {
      setLoading(false);
    }
  };

  if (ticketCode) {
    return (
      <div className="rounded-3xl border border-[var(--sage-soft)] bg-[var(--sage-pale)] p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--forest)] text-white">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="font-serif text-2xl text-[var(--forest-deep)]">
          {isEn ? "Your Message Has Been Received" : "Pesan Anda Berhasil Diterima"}
        </h3>
        <p className="mt-2 text-[14.5px] text-[var(--ink-muted)] max-w-md mx-auto leading-relaxed">
          {isEn
            ? "Thank you for contacting Yayasan Wanatani Sejahtera Indonesia. Our team will review and reply via your registered email."
            : "Terima kasih telah menghubungi Yayasan Wanatani Sejahtera Indonesia. Tim kami akan meninjau dan membalas pesan Anda melalui email yang terdaftar."}
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white border border-[var(--border-natural)] px-5 py-2 text-[13px] font-semibold text-[var(--forest)]">
          {isEn ? "Reference Code:" : "Kode Referensi:"}{" "}
          <span className="font-mono">{ticketCode}</span>
        </div>
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setTicketCode("")}
            className="text-[13.5px] font-semibold text-[var(--forest)] underline underline-offset-4 cursor-pointer"
          >
            {isEn ? "Send another message" : "Kirim pesan lainnya"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[var(--border-natural)] bg-white p-6 sm:p-9 shadow-[0_14px_40px_rgba(16,42,31,0.06)] space-y-5"
    >
      <div className="border-b border-[var(--cream-warm)] pb-4">
        <h3 className="font-serif text-2xl font-medium text-[var(--forest-deep)]">
          {effectiveTitle}
        </h3>
        <p className="mt-1 text-[13.5px] text-[var(--ink-muted)]">
          {isEn
            ? "All messages are stored securely in our backend system."
            : "Seluruh pesan tersimpan secara aman di sistem backend kami."}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[var(--forest-deep)]">
            {isEn ? "Full Name" : "Nama Lengkap"} <span className="text-[var(--earth)]">*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isEn ? "e.g., Alex Morgan" : "Contoh: Budi Santoso"}
            className="w-full rounded-xl border border-[var(--border-natural)] bg-[var(--cream)]/40 px-4 py-3 text-[14.5px] text-[var(--ink)] outline-none transition-all focus:border-[var(--forest)] focus:bg-white focus:ring-2 focus:ring-[var(--forest)]/12"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[var(--forest-deep)]">
            {isEn ? "Email Address" : "Alamat Email"} <span className="text-[var(--earth)]">*</span>
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isEn ? "name@domain.com" : "nama@domain.com"}
            className="w-full rounded-xl border border-[var(--border-natural)] bg-[var(--cream)]/40 px-4 py-3 text-[14.5px] text-[var(--ink)] outline-none transition-all focus:border-[var(--forest)] focus:bg-white focus:ring-2 focus:ring-[var(--forest)]/12"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[var(--forest-deep)]">
            {isEn ? "Phone / WhatsApp (Optional)" : "Nomor Telepon / WhatsApp (Opsional)"}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+62 812xxxxxxxx"
            className="w-full rounded-xl border border-[var(--border-natural)] bg-[var(--cream)]/40 px-4 py-3 text-[14.5px] text-[var(--ink)] outline-none transition-all focus:border-[var(--forest)] focus:bg-white focus:ring-2 focus:ring-[var(--forest)]/12"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[var(--forest-deep)]">
            {isEn ? "Subject" : "Subjek"} <span className="text-[var(--earth)]">*</span>
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={
              isEn
                ? "e.g., Agroforestry Program Collaboration"
                : "Contoh: Kolaborasi Program Agroforestri"
            }
            className="w-full rounded-xl border border-[var(--border-natural)] bg-[var(--cream)]/40 px-4 py-3 text-[14.5px] text-[var(--ink)] outline-none transition-all focus:border-[var(--forest)] focus:bg-white focus:ring-2 focus:ring-[var(--forest)]/12"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-semibold text-[var(--forest-deep)]">
          {isEn ? "Message" : "Isi Pesan"} <span className="text-[var(--earth)]">*</span>
        </label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isEn
              ? "Write your question, feedback, or collaboration plan in detail..."
              : "Tuliskan pertanyaan, saran, atau rencana kolaborasi Anda secara lengkap..."
          }
          className="w-full rounded-xl border border-[var(--border-natural)] bg-[var(--cream)]/40 px-4 py-3 text-[14.5px] text-[var(--ink)] outline-none transition-all focus:border-[var(--forest)] focus:bg-white focus:ring-2 focus:ring-[var(--forest)]/12 resize-y"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-[var(--forest)] px-8 py-3.5 text-[14px] font-semibold text-[#F8F5EE] shadow-sm transition-all hover:bg-[var(--forest-mid)] disabled:opacity-60 cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{isEn ? "Sending..." : "Mengirim..."}</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>{effectiveSubmit}</span>
          </>
        )}
      </button>
    </form>
  );
}
