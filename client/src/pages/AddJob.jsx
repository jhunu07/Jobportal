import React, { useContext, useEffect, useRef, useState } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { JobCategories, JobLocations } from '../assets/assets';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';
import axios from 'axios';

const AddJob = () => {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("Bangalore");
  const [category, setCategory] = useState("Programming");
  const [salary, setSalary] = useState("");
  const [level, setLevel] = useState("Beginner level");

  const editorRef = useRef(null);
  const quillRef = useRef(null);
  const { backendUrl, companyToken } = useContext(AppContext);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    try {
      const description = quillRef.current.root.innerHTML;
      const { data } = await axios.post(
        backendUrl + '/api/company/post-job',
        { title, description, location, category, salary, level },
        { headers: { token: companyToken } }
      );
      if (data.success) {
        toast.success(data.message);
        setTitle("");
        setSalary("");
        quillRef.current.root.innerHTML = "";
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    if (!quillRef.current && editorRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: "snow",
        placeholder: "Describe the role, responsibilities, and what success looks like...",
      });
    }
  }, []);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/10";

  return (
    <form
      onSubmit={onSubmitHandler}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(28,25,23,0.03)] sm:p-8"
    >
      <div className="mb-6 border-b border-slate-100 pb-4">
        <h1 className="text-xl font-bold text-slate-900">Post a new job</h1>
        <p className="mt-1 text-sm text-slate-500">
          Share clear details so the right candidates can apply quickly.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Job title
          </label>
          <input
            type="text"
            onChange={(e) => setTitle(e.target.value)}
            value={title}
            required
            placeholder="e.g. Senior Frontend Engineer"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Job description
          </label>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div ref={editorRef} className="min-h-[180px] bg-white" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              {JobCategories.map((cat, index) => (
                <option key={index} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputClass}
            >
              {JobLocations.map((loc, index) => (
                <option key={index} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Experience level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className={inputClass}
            >
              <option value="Beginner level">Beginner level</option>
              <option value="Intermediate level">Intermediate level</option>
              <option value="Senior level">Senior level</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Annual salary ({"\u20B9"})
            </label>
            <input
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              type="number"
              min={0}
              required
              placeholder="e.g. 1200000"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
        <button
          type="submit"
          className="rounded-xl bg-[#007AFF] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#006CE2]"
        >
          Publish job
        </button>
      </div>
    </form>
  );
};

export default AddJob;
