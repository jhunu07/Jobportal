import React, { useContext, useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import Loading from "../components/Loading";
import Navbar from "../components/Navbar";
import { assets } from "../assets/assets";
import kConvert from "k-convert";
import moment from "moment";
import JobCard from "../components/JobCard";
import Footer from "../components/Footer";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth } from "@clerk/clerk-react";
import DOMPurify from "dompurify";
import CompanyLogo from "../components/CompanyLogo";

const ApplyJob = () => {
  const { id } = useParams();
  const { getToken } = useAuth();
  const navigate = useNavigate();

  const [JobData, setJobData] = useState(null);
  const [isAlreadyApplied, setIsAlreadyApplied] = useState(false);

  const { jobs, backendUrl, userData, userApplications, fetchUserApplications } =
    useContext(AppContext);

  const fetchJob = async () => {
    try {
      const { data } = await axios.get(backendUrl + `/api/jobs/${id}`);
      if (data.success) {
        setJobData(data.job);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const applyHandler = async () => {
    try {
      if (!userData) {
        return toast.error("Please login to apply for job");
      }

      if (!userData.resume) {
        navigate("/applications");
        return toast.error("Please upload resume to apply for job");
      }

      const token = await getToken();
      const { data } = await axios.post(
        backendUrl + "/api/users/apply",
        { jobId: JobData._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        toast.success(data.message);
        fetchUserApplications();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  const checkAlreadyApplied = () => {
    const hasApplied = userApplications.some(
      (item) => item.jobId && item.jobId._id === JobData._id
    );
    setIsAlreadyApplied(hasApplied);
  };

  useEffect(() => {
    fetchJob();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (userApplications.length > 0 && JobData) {
      checkAlreadyApplied();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userApplications, JobData, id]);

  const relatedJobs = JobData
    ? jobs
        .filter(
          (job) =>
            job._id !== JobData._id &&
            job.companyId?._id === JobData.companyId?._id
        )
        .filter((job) => {
          const appliedJobIds = new Set(
            userApplications.map((app) => app.jobId && app.jobId._id)
          );
          return !appliedJobIds.has(job._id);
        })
        .slice(0, 3)
    : [];

  return JobData ? (
    <>
      <Navbar />
      <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <img src={assets.back_arrow_icon} alt="" className="h-3.5 w-3.5" />
          Back to all roles
        </Link>

        {/* Header Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(28,25,23,0.04)] sm:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
                <CompanyLogo
                  src={JobData.companyId?.image}
                  name={JobData.companyId?.name}
                  fallbackClassName="text-2xl rounded-xl"
                />
              </div>

              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {JobData.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                    <img src={assets.suitcase_icon} alt="" className="h-4 w-4 opacity-70" />
                    {JobData.companyId?.name}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <img src={assets.location_icon} alt="" className="h-4 w-4 opacity-70" />
                    {JobData.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <img src={assets.person_icon} alt="" className="h-4 w-4 opacity-70" />
                    {JobData.level}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums font-semibold text-emerald-700">
                    <img src={assets.money_icon} alt="" className="h-4 w-4 opacity-70" />
                    {"\u20B9"}{kConvert.convertTo(JobData.salary)} / yr
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <button
                onClick={applyHandler}
                disabled={isAlreadyApplied}
                className={`w-full rounded-xl px-7 py-3 text-sm font-semibold text-white shadow-sm transition md:w-auto ${
                  isAlreadyApplied
                    ? "cursor-not-allowed bg-emerald-600 opacity-85"
                    : "bg-[#007AFF] hover:bg-[#006CE2]"
                }`}
              >
                {isAlreadyApplied ? "Already Applied" : "Apply Now"}
              </button>
              <p className="text-xs text-slate-400">
                Posted {moment(JobData.date).fromNow()}
              </p>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(28,25,23,0.03)] sm:p-8 lg:col-span-2 lg:p-10">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              About this role
            </h2>
            <div
              className="rich-text"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(JobData.description || ""),
              }}
            />

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
              <p className="text-sm text-slate-500">
                Think you&apos;d be a great fit?
              </p>
              <button
                onClick={applyHandler}
                disabled={isAlreadyApplied}
                className={`rounded-xl px-8 py-3 text-sm font-semibold text-white shadow-sm transition ${
                  isAlreadyApplied
                    ? "cursor-not-allowed bg-emerald-600 opacity-85"
                    : "bg-[#007AFF] hover:bg-[#006CE2]"
                }`}
              >
                {isAlreadyApplied ? "Already Applied" : "Apply Now"}
              </button>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              More from {JobData.companyId?.name}
            </h3>
            {relatedJobs.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {relatedJobs.map((job, index) => (
                  <div key={job._id || index} className="h-auto">
                    <JobCard job={job} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                No other open roles from this company right now.
              </div>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  ) : (
    <Loading />
  );
};

export default ApplyJob;
