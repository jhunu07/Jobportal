import React, { useContext, useRef } from "react";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";

const Hero = () => {
  const { setSearchFilter, setIsSearched } = useContext(AppContext);
  const titleRef = useRef(null);
  const locationRef = useRef(null);

  const onSearch = (e) => {
    e?.preventDefault();
    setSearchFilter({
      title: titleRef.current.value,
      location: locationRef.current.value,
    });
    setIsSearched(true);
    document.getElementById("job-list")?.scrollIntoView({ behavior: "smooth" });
  };

  const quickSearch = (term) => {
    if (titleRef.current) titleRef.current.value = term;
    setSearchFilter({
      title: term,
      location: locationRef.current?.value || "",
    });
    setIsSearched(true);
    document.getElementById("job-list")?.scrollIntoView({ behavior: "smooth" });
  };

  const companies = [
    { src: assets.microsoft_logo, alt: "Microsoft", h: "h-5 sm:h-6" },
    { src: assets.walmart_logo, alt: "Walmart", h: "h-5 sm:h-6" },
    { src: assets.accenture_logo, alt: "Accenture", h: "h-5 sm:h-6" },
    { src: assets.samsung_logo, alt: "Samsung", h: "h-4 sm:h-5" },
    { src: assets.amazon_logo, alt: "Amazon", h: "h-5 sm:h-6" },
    { src: assets.adobe_logo, alt: "Adobe", h: "h-5 sm:h-6" },
  ];

  return (
    <section
      className="relative overflow-hidden border-b border-slate-200 bg-white"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.03) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }}
    >
      {/* Soft top brand wash */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#007AFF]/[0.06] to-transparent" />

      <div className="relative mx-auto max-w-5xl px-4 pb-12 pt-14 text-center sm:px-6 sm:pb-14 sm:pt-20 lg:px-8">
        <h1 className="animate-fade-up mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-[#0B1220] sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
          Your next career move{" "}
          <span className="bg-gradient-to-r from-[#007AFF] to-[#004EB8] bg-clip-text text-transparent">
            starts here.
          </span>
        </h1>

        <p className="animate-fade-up delay-75 mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
          Explore <span className="font-medium text-[#0B1220]">verified roles</span> from top teams, compare clear pay ranges, and{" "}
          <span className="font-medium text-[#0B1220]">apply directly</span> with your resume.
        </p>

        {/* Centered search bar */}
        <form
          onSubmit={onSearch}
          className="animate-fade-up delay-150 mx-auto mt-9 flex max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-300 bg-white p-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] transition-all focus-within:border-[#007AFF] focus-within:ring-4 focus-within:ring-[#007AFF]/10 sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-center gap-2.5 px-3.5 py-2.5">
            <img src={assets.search_icon} alt="" className="h-4 w-4 opacity-50" />
            <input
              ref={titleRef}
              type="text"
              placeholder="Job title, skill, or keyword"
              className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
            />
          </div>

          <div className="hidden h-7 w-px bg-slate-200 sm:block" />

          <div className="flex flex-1 items-center gap-2.5 border-t border-slate-200 px-3.5 py-2.5 sm:border-t-0">
            <img src={assets.location_icon} alt="" className="h-4 w-4 opacity-50" />
            <input
              ref={locationRef}
              type="text"
              placeholder="City or location"
              className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
            />
          </div>

          <button
            type="submit"
            className="mt-1.5 rounded-lg bg-[#007AFF] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#006CE2] sm:mt-0 sm:py-2.5"
          >
            Search
          </button>
        </form>

        {/* Popular searches */}
        <div className="animate-fade-up delay-225 mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="font-medium text-[#64748B]">Popular:</span>
          {["Developer", "Designer", "Analyst", "Manager"].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => quickSearch(term)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-[#334155] transition-colors hover:border-[#007AFF] hover:bg-[#EFF6FF] hover:text-[#007AFF]"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Full-color company logos */}
        <div className="animate-fade-up delay-225 mt-12 border-t border-slate-200/80 pt-8">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">
            Teams hiring through <span className="text-[#007AFF]">InsiderJobs</span>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-9 gap-y-5 sm:gap-x-12">
            {companies.map((company) => (
              <img
                key={company.alt}
                src={company.src}
                alt={company.alt}
                className={`${company.h} object-contain transition-transform duration-150 hover:scale-105`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
