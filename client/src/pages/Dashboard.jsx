import React, { useContext, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import CompanyLogo from "../components/CompanyLogo";

const Dashboard = () => {
  const navigate = useNavigate();
  const { companyData, companyToken, setCompanyData, setCompanyToken } =
    useContext(AppContext);

  const logout = () => {
    setCompanyToken(null);
    setCompanyData(null);
    localStorage.removeItem("companyToken");
    localStorage.removeItem("companyData");
    navigate("/");
  };

  useEffect(() => {
    if (!companyToken && !localStorage.getItem("companyToken")) {
      navigate("/");
      return;
    }
    if (companyData && window.location.pathname === "/dashboard") {
      navigate("/dashboard/manage-jobs");
    }
  }, [companyData, companyToken, navigate]);

  const sideLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-[#007AFF] text-white shadow-blue-500/20 shadow-sm"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen bg-[#F6F8FB]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              onClick={() => navigate("/")}
              className="h-7 cursor-pointer sm:h-8"
              src={assets.logo}
              alt="InsiderJobs"
            />
            <span className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:inline">
              Employer
            </span>
          </div>

          {companyData && (
            <div className="flex items-center gap-3">
              <p className="hidden text-sm font-medium text-slate-600 sm:block">
                {companyData.name}
              </p>
              <div className="group relative">
                <div className="flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white">
                  <CompanyLogo
                    src={companyData.image}
                    name={companyData.name}
                    className="h-full w-full object-cover"
                    fallbackClassName="rounded-full text-sm"
                  />
                </div>
                <div className="invisible absolute right-0 top-11 z-20 w-40 rounded-xl border border-slate-200 bg-white p-1.5 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
                  <button
                    onClick={logout}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
        <aside className="w-full shrink-0 md:w-56">
          <nav className="flex flex-row gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_1px_2px_rgba(28,25,23,0.03)] md:flex-col">
            <NavLink className={sideLinkClass} to="/dashboard/manage-jobs">
              <img className="h-4 w-4 shrink-0" src={assets.home_icon} alt="" />
              <span className="whitespace-nowrap">Manage jobs</span>
            </NavLink>
            <NavLink className={sideLinkClass} to="/dashboard/add-job">
              <img className="h-4 w-4 shrink-0" src={assets.add_icon} alt="" />
              <span className="whitespace-nowrap">Post a job</span>
            </NavLink>
            <NavLink className={sideLinkClass} to="/dashboard/view-applications">
              <img className="h-4 w-4 shrink-0" src={assets.person_tick_icon} alt="" />
              <span className="whitespace-nowrap">Applications</span>
            </NavLink>
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
