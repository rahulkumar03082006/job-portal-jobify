import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setAllJobs } from "../../redux/jobSlice";
import api from "@/utils/api";

const useGetAllJobs = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    let ignore = false;
    const getAllJobs = async () => {
      try {
        const response = await api.get("/api/job/get");
        if (!ignore && response.data.success) {
          dispatch(setAllJobs(Array.isArray(response.data.jobs) ? response.data.jobs : []));
        }
      } catch (error) {
        console.log("error in fetching all jobs", error);
      }
    };
    getAllJobs();
    return () => {
      ignore = true;
    };
  }, [dispatch]);
};

export default useGetAllJobs;