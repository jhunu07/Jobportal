import React from 'react';
import { assets } from '../assets/assets';

const AppDownload = () => {
  return (
    <section className="mx-auto my-12 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-xl border border-blue-200/70 bg-[#EEF5FF] px-7 py-10 sm:px-12 sm:py-12 lg:px-14">
        <div className="relative z-10 max-w-md">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Take your job search with you
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Get alerts when new roles match your profile and track every application from your phone.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#"
              className="inline-block transition-opacity hover:opacity-85"
            >
              <img className="h-10" src={assets.play_store} alt="Get it on Google Play" />
            </a>
            <a
              href="#"
              className="inline-block transition-opacity hover:opacity-85"
            >
              <img className="h-10" src={assets.app_store} alt="Download on the App Store" />
            </a>
          </div>
        </div>
        <img
          className="pointer-events-none absolute bottom-0 right-10 hidden w-64 select-none lg:block xl:right-16 xl:w-72"
          src={assets.app_main_img}
          alt=""
        />
      </div>
    </section>
  );
};

export default AppDownload;
