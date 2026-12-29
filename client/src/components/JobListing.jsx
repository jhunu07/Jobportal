import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { assets, JobCategories, JobLocations } from "../assets/assets";
import JobCard from "./JobCard";
import JobSkeleton from "./JobSkeleton";

const JobListing = () => {
  const { isSearched, searchFilter, setSearchFilter, jobs, isLoadingJobs } =
    useContext(AppContext);

  const [showFilter, setShowFilter] = useState(false);
  const [currrentPage, setCurrentPage] = useState(1);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState(jobs);

  const handleCategoryChange = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const handleLocationChange = (location) => {
    setSelectedLocations((prev) =>
      prev.includes(location) ? prev.filter((c) => c !== location) : [...prev, location]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedLocations([]);
    setSearchFilter({ title: "", location: "" });
  };

  useEffect(() => {
    const matchCategory = (job) =>
      selectedCategories.length === 0 || selectedCategories.includes(job.category);
    const matchLocation = (job) =>
      selectedLocations.length === 0 || selectedLocations.includes(job.location);
    const matchTitle = (job) =>
      searchFilter.title === "" ||
      job.title.toLowerCase().includes(searchFilter.title.toLowerCase());
    const matchesSearchLocation = (job) =>
      searchFilter.location === "" ||
      job.location.toLowerCase().includes(searchFilter.location.toLowerCase());

    const newfilteredJobs = jobs
      .slice()
      .reverse()
      .filter(
        (job) =>
          matchCategory(job) &&
          matchLocation(job) &&
          matchTitle(job) &&
          matchesSearchLocation(job)
      );

    setFilteredJobs(newfilteredJobs);
    setCurrentPage(1);
  }, [jobs, selectedCategories, selectedLocations, searchFilter]);

  const totalPages = Math.ceil(filteredJobs.length / 6);
  const hasAnyFilter =
    selectedCategories.length > 0 ||
    selectedLocations.length > 0 ||
    Boolean(searchFilter.title) ||
    Boolean(searchFilter.location);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:gap-10 lg:px-8">
      {/* Sidebar Filters (flat hairline divider, no floating box) */}
      <aside className="w-full lg:w-52 lg:shrink-0 lg:border-r lg:border-slate-200 lg:pr-6">
        <div className="lg:sticky lg:top-24">
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <button
              onClick={() => setShowFilter((prev) => !prev)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700"
            >
              {showFilter ? "Hide filters" : "Filters"}
            </button>
            {hasAnyFilter && (
              <button
                onClick={clearAllFilters}
                className="text-xs font-medium text-[#007AFF] hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          <div className={`${showFilter ? "block" : "hidden"} lg:block`}>
            <div className="hidden items-center justify-between pb-4 lg:flex">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Filters
              </h3>
              {hasAnyFilter && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs font-medium text-[#007AFF] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            {isSearched && (searchFilter.title || searchFilter.location) && (
              <div className="mb-5 border-b border-slate-200 pb-4">
                <p className="mb-2 text-xs text-slate-500">Active search</p>
                <div className="flex flex-wrap gap-1.5">
                  {searchFilter.title && (
                    <span className="inline-flex items-center gap-1.5 rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-[#006CE2]">
                      {searchFilter.title}
                      <img
                        onClick={() =>
                          setSearchFilter((prev) => ({ ...prev, title: "" }))
                        }
                        className="h-2.5 w-2.5 cursor-pointer opacity-70 hover:opacity-100"
                        src={assets.cross_icon}
                        alt="Remove filter"
                      />
                    </span>
                  )}
                  {searchFilter.location && (
                    <span className="inline-flex items-center gap-1.5 rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-[#006CE2]">
                      {searchFilter.location}
                      <img
                        onClick={() =>
                          setSearchFilter((prev) => ({ ...prev, location: "" }))
                        }
                        className="h-2.5 w-2.5 cursor-pointer opacity-70 hover:opacity-100"
                        src={assets.cross_icon}
                        alt="Remove filter"
                      />
                    </span>
                  )}
                </div>
              </div>
            )}

            <div>
              <h4 className="mb-2.5 text-xs font-medium text-slate-500">Category</h4>
              <ul className="space-y-2">
                {JobCategories.map((category, index) => (
                  <li key={index}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 hover:text-slate-900">
                      <input
                        className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-[#007AFF]"
                        type="checkbox"
                        onChange={() => handleCategoryChange(category)}
                        checked={selectedCategories.includes(category)}
                      />
                      <span>{category}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <h4 className="mb-2.5 text-xs font-medium text-slate-500">Location</h4>
              <ul className="space-y-2">
                {JobLocations.map((location, index) => (
                  <li key={index}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 hover:text-slate-900">
                      <input
                        className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-[#007AFF]"
                        type="checkbox"
                        onChange={() => handleLocationChange(location)}
                        checked={selectedLocations.includes(location)}
                      />
                      <span>{location}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </aside>

      {/* Job Results (3 per row on desktop) */}
      <section className="min-w-0 flex-1" id="job-list">
        <div className="mb-5 flex items-baseline justify-between gap-2 border-b border-slate-200 pb-3.5">
          <h2 className="text-lg font-bold text-slate-900">Latest roles</h2>
          <p className="text-xs font-medium text-slate-500">
            {isLoadingJobs ? (
              "Loading..."
            ) : (
              <>
                <span className="tabular-nums text-slate-900">{filteredJobs.length}</span>{" "}
                {filteredJobs.length === 1 ? "job" : "jobs"}
              </>
            )}
          </p>
        </div>

        {isLoadingJobs ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <JobSkeleton key={index} />
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No roles match your filters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try removing a filter or searching with a broader term.
            </p>
            {hasAnyFilter && (
              <button
                onClick={clearAllFilters}
                className="mt-4 rounded-md bg-[#007AFF] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#006CE2]"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredJobs
              .slice((currrentPage - 1) * 6, currrentPage * 6)
              .map((job, index) => (
                <div
                  key={job._id || index}
                  className="animate-fade-up"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <JobCard job={job} />
                </div>
              ))}
          </div>
        )}

        {/* Pagination */}
        {!isLoadingJobs && totalPages > 1 && (
          <div className="mt-9 flex items-center justify-center gap-1.5">
            <a href="#job-list">
              <button
                onClick={() => setCurrentPage(Math.max(currrentPage - 1, 1))}
                disabled={currrentPage === 1}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white transition-colors hover:border-slate-400 disabled:opacity-40"
              >
                <img src={assets.left_arrow_icon} alt="Previous page" className="h-3 w-3" />
              </button>
            </a>

            {Array.from({ length: totalPages }).map((_, index) => (
              <a key={index} href="#job-list">
                <button
                  onClick={() => setCurrentPage(index + 1)}
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-semibold tabular-nums transition-colors ${
                    currrentPage === index + 1
                      ? "bg-[#007AFF] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                  }`}
                >
                  {index + 1}
                </button>
              </a>
            ))}

            <a href="#job-list">
              <button
                onClick={() => setCurrentPage(Math.min(currrentPage + 1, totalPages))}
                disabled={currrentPage === totalPages}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white transition-colors hover:border-slate-400 disabled:opacity-40"
              >
                <img src={assets.right_arrow_icon} alt="Next page" className="h-3 w-3" />
              </button>
            </a>
          </div>
        )}
      </section>
    </div>
  );
};

export default JobListing;
