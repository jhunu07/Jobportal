import React from "react";
import { Link } from "react-router-dom";
import NavBar from "../components/Navbar";
import Footer from "../components/Footer";

const AboutUs = () => {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            About us
          </p>
          <h1 className="mt-3 text-4xl font-extrabold text-slate-900 sm:text-5xl">
            Hiring built around clarity, not clutter.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            We connect thoughtful candidates directly with hiring teams — fewer hoops, transparent role details, and faster feedback.
          </p>
        </div>

        {/* Story */}
        <div className="mb-16 grid items-center gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(28,25,23,0.03)] sm:p-10 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl">
            <img
              src="https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg"
              alt="Team collaborating"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Who we are</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Job hunting shouldn&apos;t feel like shouting into a void. At{" "}
              <strong className="font-semibold text-slate-900">InsiderJobs</strong>, we make it straightforward for graduates, experienced specialists, and hiring managers to find each other without spammy listings or endless forms.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Every listing highlights the role, location, experience level, and compensation upfront so both sides spend time on conversations that actually fit.
            </p>
          </div>
        </div>

        {/* Values */}
        <div className="mb-16">
          <h2 className="mb-6 text-center text-2xl font-bold text-slate-900">
            What we stand for
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Accessibility",
                body: "Simple, fast, and usable from any device — so your next opportunity is never buried behind friction.",
              },
              {
                title: "Transparency",
                body: "Clear descriptions, upfront salary ranges, and live application statuses for candidates and recruiters alike.",
              },
              {
                title: "Momentum",
                body: "We focus on direct applications and quick review workflows so good matches happen faster.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(28,25,23,0.03)]"
              >
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="rounded-3xl bg-gradient-to-br from-[#007AFF] to-[#0056C1] px-8 py-12 text-center text-white shadow-lg shadow-blue-500/15 sm:px-14">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Ready for your next chapter?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-blue-50">
            Explore open positions across engineering, design, data, and management.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-xl bg-white px-6 py-2.5 text-sm font-semibold text-[#007AFF] transition hover:bg-blue-50"
          >
            Browse open roles
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default AboutUs;
