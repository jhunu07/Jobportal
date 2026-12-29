import React, { useContext, useEffect, useState } from 'react';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loading from '../components/Loading';

const ManageJobs = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState(false);
  const { backendUrl, companyToken } = useContext(AppContext);

  const fetchCompanyJobs = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/company/list-jobs', {
        headers: { token: companyToken },
      });
      if (data.success) {
        setJobs(data.jobsData.reverse());
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const changeJobVisibility = async (id) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/company/change-visibility',
        { id },
        { headers: { token: companyToken } }
      );
      if (data.success) {
        toast.success(data.message);
        fetchCompanyJobs();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    if (companyToken) {
      fetchCompanyJobs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyToken]);

  if (!jobs) return <Loading />;

  return jobs.length === 0 ? (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
      <p className="text-lg font-bold text-slate-900">No jobs posted yet</p>
      <p className="mt-1 text-sm text-slate-500">
        Publish your first open role to start receiving applications.
      </p>
      <button
        onClick={() => navigate('/dashboard/add-job')}
        className="mt-6 rounded-xl bg-[#007AFF] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#006CE2]"
      >
        Post a job
      </button>
    </div>
  ) : (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Manage jobs</h1>
          <p className="text-xs text-slate-500">
            {jobs.length} {jobs.length === 1 ? 'listing' : 'listings'} posted
          </p>
        </div>
        <button
          onClick={() => navigate('/dashboard/add-job')}
          className="rounded-xl bg-[#007AFF] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#006CE2]"
        >
          Add new job
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3.5 max-sm:hidden">#</th>
              <th className="px-6 py-3.5">Job title</th>
              <th className="px-6 py-3.5 max-md:hidden">Posted</th>
              <th className="px-6 py-3.5 max-sm:hidden">Location</th>
              <th className="px-6 py-3.5 text-center">Applicants</th>
              <th className="px-6 py-3.5 text-center">Visible</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {jobs.map((job, index) => (
              <tr key={job._id || index} className="transition hover:bg-slate-50/70">
                <td className="px-6 py-4 tabular-nums text-slate-400 max-sm:hidden">
                  {index + 1}
                </td>
                <td className="px-6 py-4 font-semibold text-slate-900">{job.title}</td>
                <td className="px-6 py-4 tabular-nums text-slate-500 max-md:hidden">
                  {moment(job.date).format('ll')}
                </td>
                <td className="px-6 py-4 text-slate-600 max-sm:hidden">{job.location}</td>
                <td className="px-6 py-4 text-center">
                  <span className="inline-flex min-w-[2rem] items-center justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
                    {job.applicants}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <input
                    onChange={() => changeJobVisibility(job._id)}
                    type="checkbox"
                    checked={job.visible}
                    className="h-4 w-4 cursor-pointer accent-[#007AFF]"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageJobs;
