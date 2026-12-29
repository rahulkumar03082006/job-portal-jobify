import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setAdminJobs } from "../../redux/jobSlice";
import api from "@/utils/api";

const useGetAllAdminJobs = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    let ignore = false;
    const getAllAdminJobs = async () => {
      try {
        const response = await api.get("/api/job/get-admin-jobs");
        if (!ignore && response.data.success) {
          dispatch(setAdminJobs(Array.isArray(response.data.jobs) ? response.data.jobs : []));
        }
      } catch (error) {
        console.log("error in fetching admin jobs", error);
      }
    };
    getAllAdminJobs();
    return () => {
      ignore = true;
    };
  }, [dispatch]);
};

export default useGetAllAdminJobs;