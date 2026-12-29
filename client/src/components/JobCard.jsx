import React from 'react';
import { useNavigate } from 'react-router-dom';
import DOMPurify from 'dompurify';
import kConvert from 'k-convert';
import moment from 'moment';
import CompanyLogo from './CompanyLogo';

const JobCard = ({ job }) => {
  const navigate = useNavigate();

  const plainDescription = DOMPurify.sanitize(job.description || '', { ALLOWED_TAGS: [] })
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 115);

  const goToJob = () => {
    navigate(`/apply-job/${job._id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article
      onClick={goToJob}
      className="group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white p-5 transition-all duration-150 hover:border-slate-300"
    >
      {/* Subtle brand accent bar on hover */}
      <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-[#007AFF] transition-transform duration-200 group-hover:scale-x-100" />

      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 p-1">
              <CompanyLogo
                src={job.companyId?.image}
                name={job.companyId?.name}
                fallbackClassName="text-sm rounded"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800">
                {job.companyId?.name || 'Hiring Team'}
              </p>
              <p className="text-[11px] text-slate-400">
                {job.date ? moment(job.date).fromNow() : 'Recently posted'}
              </p>
            </div>
          </div>

          {job.salary > 0 && (
            <span className="shrink-0 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-700">
              {"\u20B9"}{kConvert.convertTo(job.salary)}
            </span>
          )}
        </div>

        <h4 className="mt-4 line-clamp-1 text-[16px] font-bold text-slate-900 transition-colors group-hover:text-[#007AFF]">
          {job.title}
        </h4>

        <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
          <span>{job.location}</span>
          <span className="text-slate-300">·</span>
          <span>{job.level}</span>
        </p>

        <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-600">
          {plainDescription || 'View full job description and requirements.'}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span className="truncate text-xs font-medium text-slate-400">
          {job.category}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            goToJob();
          }}
          className="shrink-0 rounded-md bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#007AFF] transition-colors group-hover:bg-[#007AFF] group-hover:text-white"
        >
          Apply now
        </button>
      </div>
    </article>
  );
};

export default JobCard;
