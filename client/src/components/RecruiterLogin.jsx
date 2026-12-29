import React, { useEffect, useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { assets } from '../assets/assets';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const RecruiterLogin = () => {
  const navigate = useNavigate();
  const [state, setState] = useState('Login');

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [image, setImage] = useState(null);

  const { backendUrl, setShowRecruiterLogin, setCompanyToken, setCompanyData } =
    useContext(AppContext);

  const saveAuthData = (token, company) => {
    setCompanyToken(token);
    setCompanyData(company);
    localStorage.setItem('companyToken', token);
    localStorage.setItem('companyData', JSON.stringify(company));
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      if (state === 'Login') {
        const { data } = await axios.post(`${backendUrl}/api/company/login`, {
          email,
          password,
        });
        if (data?.success) {
          saveAuthData(data.token, data.company);
          setShowRecruiterLogin(false);
          navigate('/dashboard/manage-jobs');
        } else {
          toast.error(data?.message || 'Login failed');
        }
        return;
      }

      const formData = new FormData();
      if (image) formData.append('image', image);
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);

      const { data } = await axios.post(`${backendUrl}/api/company/register`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data?.success) {
        saveAuthData(data.token, data.company);
        setShowRecruiterLogin(false);
        navigate('/dashboard/manage-jobs');
      } else {
        toast.error(data?.message || 'Registration failed');
      }
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message ||
        'Something went wrong';
      toast.error(message);
    }
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const fieldClass =
    'flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 transition focus-within:border-[#007AFF] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#007AFF]/10';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4 backdrop-blur-sm">
      <form
        className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl sm:p-8"
        onSubmit={onSubmitHandler}
      >
        <button
          type="button"
          onClick={() => setShowRecruiterLogin(false)}
          aria-label="Close"
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <img className="h-3.5 w-3.5" src={assets.cross_icon} alt="" />
        </button>

        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Employer Portal
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {state === 'Login' ? 'Welcome back' : 'Create employer account'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {state === 'Login'
              ? 'Sign in to manage listings and review applicants.'
              : 'Set up your company profile in under a minute.'}
          </p>
        </div>

        <div className="space-y-4">
          {state !== 'Login' && (
            <>
              <div className="flex items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                <img
                  src={image ? URL.createObjectURL(image) : assets.profile_upload_icon}
                  alt="Company logo"
                  className="h-12 w-12 cursor-pointer rounded-full border border-slate-200 bg-white object-cover"
                  onClick={() => document.getElementById('fileInput').click()}
                />
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => document.getElementById('fileInput').click()}
                    className="text-sm font-semibold text-slate-800 hover:underline"
                  >
                    {image ? 'Change company logo' : 'Upload company logo'}
                  </button>
                  <p className="truncate text-xs text-slate-500">
                    {image ? image.name : 'PNG, JPG, or WebP up to 2 MB'}
                  </p>
                </div>
                <input
                  id="fileInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setImage(e.target.files[0])}
                />
              </div>

              <div className={fieldClass}>
                <img src={assets.person_icon} alt="" className="h-4 w-4 opacity-50" />
                <input
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                  type="text"
                  placeholder="Company name"
                  required
                  className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>
            </>
          )}

          <div className={fieldClass}>
            <img src={assets.email_icon} alt="" className="h-4 w-4 opacity-50" />
            <input
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              type="email"
              placeholder="Work email"
              required
              className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
            />
          </div>

          <div className={fieldClass}>
            <img src={assets.lock_icon} alt="" className="h-4 w-4 opacity-50" />
            <input
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              type="password"
              placeholder={state === 'Register' ? 'Password (min 8 characters)' : 'Password'}
              minLength={state === 'Register' ? 8 : undefined}
              required
              className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none"
            />
          </div>
        </div>

        {state === 'Login' && (
          <div className="mt-2.5 text-right">
            <button
              type="button"
              onClick={() =>
                toast.info('Please contact support@jobportal.com to reset your password.')
              }
              className="text-xs font-medium text-slate-500 hover:text-slate-900 hover:underline"
            >
              Forgot password?
            </button>
          </div>
        )}

        <button
          type="submit"
          className="mt-6 w-full rounded-xl bg-[#007AFF] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#006CE2]"
        >
          {state === 'Login' ? 'Sign in' : 'Create account'}
        </button>

        <p className="mt-5 text-center text-sm text-slate-500">
          {state === 'Login' ? (
            <>
              New to InsiderJobs?{' '}
              <button
                type="button"
                className="font-semibold text-slate-900 hover:underline"
                onClick={() => setState('Register')}
              >
                Create account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                className="font-semibold text-slate-900 hover:underline"
                onClick={() => setState('Login')}
              >
                Sign in
              </button>
            </>
          )}
        </p>
      </form>
    </div>
  );
};

export default RecruiterLogin;
