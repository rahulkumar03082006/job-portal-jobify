import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { setSingleCompany } from "../../redux/companySlice";
import api from "@/utils/api";

const CreateCompany = () => {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const submitHandler = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Please enter a company name");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post("/api/company/register", { name: trimmed });
      if (response.data.success || response.data.succcess) {
        dispatch(setSingleCompany(response.data.company));
        toast.success(response.data.message);
        navigate(`/admin/update/company/${response.data.company._id}`);
      } else {
        toast.error(response.data.message || "Failed to create company");
      }
    } catch (error) {
      console.log("Error in creating company", error);
      toast.error(error.response?.data?.message || "An error occurred while creating the company.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 px-4">
      <div className="flex justify-center items-center mx-auto mt-6">
        <form
          onSubmit={submitHandler}
          className="w-full max-w-md p-8 mx-auto shadow-md flex flex-col gap-4 border rounded-xl border-gray-200 bg-white"
        >
          <h1 className="text-2xl font-bold text-center">Create New Company</h1>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="company-name">Company Name</Label>
            <Input
              id="company-name"
              type="text"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter company name"
              required
            />
          </div>
          <Button
            disabled={loading}
            type="submit"
            className="bg-black text-white w-full hover:bg-orange-600 cursor-pointer"
          >
            {loading ? "Creating..." : "Create"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default CreateCompany;
