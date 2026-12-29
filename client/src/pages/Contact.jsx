import React, { useState } from "react";
import emailjs from "@emailjs/browser";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setIsSuccess(false);

    const templateParams = {
      from_name: form.name,
      from_email: form.email,
      message: form.message,
    };

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setError("Configuration error: Email service is not set up.");
      setIsLoading(false);
      return;
    }

    emailjs.send(serviceId, templateId, templateParams, publicKey).then(
      () => {
        setIsSuccess(true);
        setForm({ name: "", email: "", message: "" });
        setIsLoading(false);
      },
      () => {
        setError("Failed to send message. Please try again.");
        setIsLoading(false);
      }
    );
  };

  const inputClass =
    "mt-1.5 block w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#007AFF] focus:bg-white focus:ring-2 focus:ring-[#007AFF]/10";

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Contact
          </p>
          <h1 className="mt-2 text-4xl font-extrabold text-slate-900">
            Get in touch
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Questions about an application, posting a role, or your account? Send us a note and we&apos;ll reply promptly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(28,25,23,0.03)] sm:p-8 md:col-span-3"
          >
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Full name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Jane Doe"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="jane@example.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Message
              </label>
              <textarea
                name="message"
                rows="5"
                value={form.message}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Tell us how we can help..."
              />
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-xl bg-[#007AFF] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#006CE2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Sending..." : "Send message"}
              </button>
              {isSuccess && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
                  Message sent — we&apos;ll get back to you soon.
                </p>
              )}
              {error && (
                <p className="mt-3 rounded-lg bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
                  {error}
                </p>
              )}
            </div>
          </form>

          {/* Info Panel */}
          <aside className="space-y-4 md:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-sm font-bold text-slate-900">Support</h3>
              <p className="mt-2 text-sm text-slate-600">support@jobportal.com</p>
              <p className="mt-1 text-sm text-slate-600">+1 234 567 890</p>
              <p className="mt-2 text-xs text-slate-400">Mon–Fri, 9am–6pm EST</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-sm font-bold text-slate-900">Office</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                InsiderJobs HQ
                <br />
                Gondal, Rajkot
                <br />
                Gujarat 360003, India
              </p>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Contact;
