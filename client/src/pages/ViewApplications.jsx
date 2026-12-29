import React, { useContext, useState, useEffect } from 'react';
import { assets } from '../assets/assets';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loading from '../components/Loading';

const ViewApplications = () => {
  const { backendUrl, companyToken } = useContext(AppContext);
  const [applicants, setApplicants] = useState(false);

  const fetchCompanyJobApplications = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/company/applicants', {
        headers: { token: companyToken },
      });
      if (data.success) {
        setApplicants(data.applications.reverse());
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const changeJobApplicationStatus = async (id, status) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/company/change-status',
        { id, status },
        { headers: { token: companyToken } }
      );
      if (data.success) {
        fetchCompanyJobApplications();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    if (companyToken) {
      fetchCompanyJobApplications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyToken]);

  if (!applicants) return <Loading />;

  const validApplicants = applicants.filter((item) => item.jobId && item.userId);

  return validApplicants.length === 0 ? (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
      <p className="text-lg font-bold text-slate-900">No applications yet</p>
      <p className="mt-1 text-sm text-slate-500">
        Candidates who apply to your listings will appear here.
      </p>
    </div>
  ) : (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
      <div className="border-b border-slate-100 px-6 py-4">
        <h1 className="text-lg font-bold text-slate-900">Applications</h1>
        <p className="text-xs text-slate-500">
          {validApplicants.length} total submissions
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3.5 max-sm:hidden">#</th>
              <th className="px-6 py-3.5">Candidate</th>
              <th className="px-6 py-3.5">Role</th>
              <th className="px-6 py-3.5 max-md:hidden">Location</th>
              <th className="px-6 py-3.5">Resume</th>
              <th className="px-6 py-3.5">Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {validApplicants.map((applicant, index) => (
              <tr key={applicant._id || index} className="transition hover:bg-slate-50/70">
                <td className="px-6 py-4 tabular-nums text-slate-400 max-sm:hidden">
                  {index + 1}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={applicant.userId.image}
                      alt=""
                      className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                    />
                    <span className="font-semibold text-slate-900">
                      {applicant.userId.name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-700">{applicant.jobId.title}</td>
                <td className="px-6 py-4 text-slate-500 max-md:hidden">
                  {applicant.jobId.location}
                </td>
                <td className="px-6 py-4">
                  <a
                    href={applicant.userId.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                  >
                    PDF
                    <img
                      src={assets.resume_download_icon}
                      alt=""
                      className="h-3.5 w-3.5"
                    />
                  </a>
                </td>
                <td className="px-6 py-4">
                  {applicant.status === "Pending" ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          changeJobApplicationStatus(applicant._id, "Accepted")
                        }
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() =>
                          changeJobApplicationStatus(applicant._id, "Rejected")
                        }
                        className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        applicant.status === "Accepted"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                      }`}
                    >
                      {applicant.status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewApplications;
