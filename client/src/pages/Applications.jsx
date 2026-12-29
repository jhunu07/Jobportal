import React, { useContext, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { assets } from '../assets/assets';
import moment from 'moment';
import Footer from '../components/Footer';
import { AppContext } from '../context/AppContext';
import { useAuth, useUser } from '@clerk/clerk-react';
import { toast } from 'react-toastify';
import axios from 'axios';
import CompanyLogo from '../components/CompanyLogo';

const Applications = () => {
  const { user } = useUser();
  const { getToken } = useAuth();

  const [isEdit, setIsEdit] = useState(false);
  const [resume, setResume] = useState(null);

  const { backendUrl, userData, userApplications, fetchUserData, fetchUserApplications } =
    useContext(AppContext);

  const updateResume = async () => {
    if (!resume) {
      return toast.error("Please select a PDF resume file");
    }
    try {
      const formData = new FormData();
      formData.append('resume', resume);

      const token = await getToken();
      const { data } = await axios.post(
        backendUrl + '/api/users/update-resume',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        toast.success(data.message);
        await fetchUserData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
    setIsEdit(false);
    setResume(null);
  };

  useEffect(() => {
    if (user) {
      fetchUserApplications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const statusClasses = (status) => {
    if (status === "Accepted") return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    if (status === "Rejected") return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
    return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Your applications</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your resume and track where each application stands.
          </p>
        </div>

        {/* Resume Card */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">Resume</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Upload a PDF resume to apply quickly to open positions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isEdit || !userData?.resume ? (
                <>
                  <label
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-100"
                    htmlFor="resumeupload"
                  >
                    <img src={assets.profile_upload_icon} alt="" className="h-5 w-5" />
                    <span className="max-w-[180px] truncate">
                      {resume ? resume.name : "Choose PDF"}
                    </span>
                    <input
                      id="resumeupload"
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => setResume(e.target.files[0])}
                      className="hidden"
                    />
                  </label>
                  <button
                    onClick={updateResume}
                    className="rounded-lg bg-[#007AFF] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#006CE2]"
                  >
                    Save resume
                  </button>
                  {userData?.resume && (
                    <button
                      onClick={() => {
                        setIsEdit(false);
                        setResume(null);
                      }}
                      className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  )}
                </>
              ) : (
                <>
                  <a
                    href={userData?.resume}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition hover:border-slate-300 hover:bg-slate-100"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View resume
                  </a>
                  <button
                    onClick={() => setIsEdit(true)}
                    className="rounded-lg bg-[#007AFF] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#006CE2]"
                  >
                    Update
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Applications Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-bold text-slate-900">
              Applied roles ({userApplications.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Company</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5 max-sm:hidden">Location</th>
                  <th className="px-6 py-3.5 max-md:hidden">Applied on</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(userApplications || []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-14 text-center text-slate-500">
                      You haven&apos;t applied to any roles yet.
                    </td>
                  </tr>
                ) : (
                  (userApplications || []).map((job, index) => (
                    <tr className="transition hover:bg-slate-50/70" key={job._id || index}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-0.5">
                            <CompanyLogo
                              src={job?.companyId?.image}
                              name={job?.companyId?.name}
                              fallbackClassName="text-xs rounded-md"
                            />
                          </div>
                          <span className="font-medium text-slate-900">
                            {job?.companyId?.name || "Unknown Company"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">
                        {job?.jobId?.title || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-slate-500 max-sm:hidden">
                        {job?.jobId?.location || "N/A"}
                      </td>
                      <td className="px-6 py-4 tabular-nums text-slate-500 max-md:hidden">
                        {job?.date ? moment(job.date).format("ll") : "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClasses(
                            job?.status
                          )}`}
                        >
                          {job?.status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Applications;
