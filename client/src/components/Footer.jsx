import React, { useState } from "react";
import { assets } from "../assets/assets";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [logoError, setLogoError] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    setEmail("");
  };

  const links = [
    { label: "Home", href: "/" },
    { label: "Jobs", href: "#job-list" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const socialLinks = [
    { name: "Facebook", icon: assets.facebook_icon },
    { name: "Twitter", icon: assets.twitter_icon },
    { name: "LinkedIn", icon: assets.linkedin_icon },
  ];

  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <img src={assets.logo} alt="InsiderJobs" className="h-7" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              Connecting candidates directly with hiring teams across engineering, design, data, and operations.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="#"
                aria-label="Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 transition hover:border-[#007AFF]/40 hover:bg-blue-50"
              >
                <img src={assets.facebook_icon} alt="" className="h-4 w-4 opacity-75" />
              </a>
              <a
                href="#"
                aria-label="Twitter"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 transition hover:border-[#007AFF]/40 hover:bg-blue-50"
              >
                <img src={assets.twitter_icon} alt="" className="h-4 w-4 opacity-75" />
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 transition hover:border-[#007AFF]/40 hover:bg-blue-50"
              >
                <img src={assets.instagram_icon} alt="" className="h-4 w-4 opacity-75" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Navigate
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
              <li><Link to="/" className="transition hover:text-[#007AFF]">Home</Link></li>
              <li><a href="/#job-list" className="transition hover:text-[#007AFF]">Browse jobs</a></li>
              <li><Link to="/about" className="transition hover:text-[#007AFF]">About</Link></li>
              <li><Link to="/contact" className="transition hover:text-[#007AFF]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
              <li>support@jobportal.com</li>
              <li>+1 234 567 890</li>
              <li>Mon–Fri, 9am–6pm EST</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} InsiderJobs. All rights reserved.</p>
          <p>Built for clear, direct hiring.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
