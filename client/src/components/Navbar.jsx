import React, { useContext } from 'react';
import { assets } from '../assets/assets';
import { useClerk, UserButton, useUser } from '@clerk/clerk-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const NavBar = () => {
  const { openSignIn } = useClerk();
  const { user } = useUser();
  const navigate = useNavigate();
  const { setShowRecruiterLogin } = useContext(AppContext);

  const navLinkClass = ({ isActive }) =>
    `relative py-1 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'text-[#007AFF] after:absolute after:bottom-[-2px] after:left-0 after:h-[2px] after:w-full after:rounded-full after:bg-[#007AFF]'
        : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <img
            onClick={() => navigate('/')}
            className="h-7 cursor-pointer select-none transition-opacity hover:opacity-85 sm:h-8"
            src={assets.logo}
            alt="InsiderJobs"
          />
          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Jobs
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>
        </div>

        {user ? (
          <div className="flex items-center gap-3.5">
            <Link
              to="/applications"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-[#007AFF]/40 hover:bg-blue-50/50 hover:text-[#007AFF]"
            >
              Applied jobs
            </Link>
            <span className="hidden text-sm font-medium text-slate-600 sm:inline">
              {user.firstName}
            </span>
            <UserButton />
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setShowRecruiterLogin(true)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              For Employers
            </button>
            <button
              className="rounded-lg bg-[#007AFF] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-500/20 transition duration-200 hover:bg-[#006CE2] active:scale-[0.98]"
              onClick={openSignIn}
            >
              Sign in
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default NavBar;
