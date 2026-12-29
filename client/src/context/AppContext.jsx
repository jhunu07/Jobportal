import { createContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useUser,useAuth } from "@clerk/clerk-react";



//   using Clerk, import these hooks


// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

export const AppContextProvider = (props) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const { user } = useUser();   //  Clerk hook
  const { getToken } = useAuth(); //  Clerk hook

  const [searchFilter, setSearchFilter] = useState({
    title: "",
    location: "",
  });

  const [isSearched, setIsSearched] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [showRecruiterLogin, setShowRecruiterLogin] = useState(false);
  const [companyToken, setCompanyToken] = useState(null);
  const [companyData, setCompanyData] = useState(null);

  const [userData, setUserData] = useState(null);
  const [userApplications, setUserApplications] = useState([]);

  //  fetch jobs
  const fetchJobs = async () => {
    setIsLoadingJobs(true);
    try {
      const { data } = await axios.get(backendUrl + "/api/jobs");

      if (data.success) {
        setJobs(data.jobsData || data.jobs || []); //  handles both keys
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsLoadingJobs(false);
    }
  };

  //  fetch company data
  const fetchCompanyData = async () => {
    try {
      const { data } = await axios.get(
        backendUrl + "/api/company/company",
        { headers: { token: companyToken } }
      );

      if (data.success) {
        setCompanyData(data.company);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error?.response?.status === 401) {
        setCompanyToken(null);
        setCompanyData(null);
        localStorage.removeItem("companyToken");
        localStorage.removeItem("companyData");
        return;
      }
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  //  fetch user data
  const fetchUserData = async () => {
    try {
      const token = await getToken();

      const { data } = await axios.get(backendUrl + '/api/users/user',
        { headers: { Authorization: `Bearer ${token}` } } );

      if (data.success) {
        setUserData(data.user);
       
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };


  // Function to fetch use applied data

  const fetchUserApplications = async () => {
     try {
      const token = await getToken();
      const {data} = await axios.get(backendUrl +'/api/users/applications',
      {headers: {Authorization: `Bearer ${token}`}})

      if(data.success){
        setUserApplications(data.applications)
      }else{
        toast.error(data.message)
      }


     } catch (error) {
      toast.error(error.message)
     }
       }

  //  Run fetchJobs on mount
  useEffect(() => {
    fetchJobs();
    const storedToken = localStorage.getItem("companyToken");
    if (storedToken) setCompanyToken(storedToken);
  }, []);

  //  Fetch company data when companyToken exists
  useEffect(() => {
    if (companyToken) {
      fetchCompanyData();
    }
  }, [companyToken]);



  // Fetch user data if logged in
  useEffect(() => {
    if (user) {
      fetchUserData();
      fetchUserApplications();
    }
  }, [user]);



  
  const value = {
    searchFilter,
    setSearchFilter,
    isSearched,
    setIsSearched,
    jobs,
    setJobs,
    isLoadingJobs,
    showRecruiterLogin,
    setShowRecruiterLogin,
    companyToken,
    setCompanyToken,
    companyData,
    setCompanyData,
    userData,
    setUserData,
    userApplications,
    setUserApplications,
    backendUrl,
    fetchUserData,
    fetchUserApplications,
   
  };

  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  );
};
