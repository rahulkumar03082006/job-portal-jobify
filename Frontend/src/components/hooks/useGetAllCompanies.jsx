import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setCompanies } from "../../redux/companySlice";
import api from "@/utils/api";

const useGetAllCompanies = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    let ignore = false;
    const getAllCompanies = async () => {
      try {
        const response = await api.get("/api/company/companies");
        if (!ignore && response.data.success) {
          dispatch(
            setCompanies(Array.isArray(response.data.companies) ? response.data.companies : [])
          );
        }
      } catch (error) {
        console.log("error in fetching companies", error);
      }
    };
    getAllCompanies();
    return () => {
      ignore = true;
    };
  }, [dispatch]);
};

export default useGetAllCompanies;