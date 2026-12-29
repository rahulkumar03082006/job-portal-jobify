import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import api from "@/utils/api";

const UpdateCompany = () => {
  const { id: companyId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [inputs, setInputs] = useState({
    name: "",
    location: "",
    website: "",
    description: "",
    file: null,
  });

  useEffect(() => {
    let ignore = false;
    const fetchCompany = async () => {
      try {
        const res = await api.get(`/api/company/single-company/${companyId}`);
        if (!ignore && res.data.success && res.data.company) {
          const c = res.data.company;
          setInputs({
            name: c.name || "",
            location: c.location || "",
            website: c.website || "",
            description: c.description || "",
            file: null,
          });
        }
      } catch (error) {
        console.log("error fetching company", error);
      }
    };
    fetchCompany();
    return () => {
      ignore = true;
    };
  }, [companyId]);

  const onChangeHandler = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fileHandler = (e) => {
    setInputs((prev) => ({ ...prev, file: e.target.files?.[0] || null }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", inputs.name.trim());
    formData.append("description", inputs.description.trim());
    formData.append("website", inputs.website.trim());
    formData.append("location", inputs.location.trim());
    if (inputs.file) {
      formData.append("file", inputs.file);
    }

    try {
      setLoading(true);
      const response = await api.put(`/api/company/update/${companyId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (response.data.success) {
        toast.success(response.data.message);
        navigate("/admin/companies");
      } else {
        toast.error(response.data.message || "Update failed");
      }
    } catch (error) {
      console.log("error in updating company", error);
      toast.error(error.response?.data?.message || "Unable to update company");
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
          <h1 className="text-2xl font-bold text-center">Update Company</h1>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="update-name">Name</Label>
            <Input
              id="update-name"
              type="text"
              name="name"
              value={inputs.name}
              onChange={onChangeHandler}
              placeholder="Enter company name"
            />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="update-website">Website</Label>
            <Input
              id="update-website"
              type="text"
              name="website"
              value={inputs.website}
              onChange={onChangeHandler}
              placeholder="Enter company website"
            />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="update-description">Description</Label>
            <Input
              id="update-description"
              type="text"
              name="description"
              value={inputs.description}
              onChange={onChangeHandler}
              placeholder="Enter description"
            />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="update-location">Location</Label>
            <Input
              id="update-location"
              type="text"
              name="location"
              value={inputs.location}
              onChange={onChangeHandler}
              placeholder="Enter company location"
            />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="update-logo">Logo (optional)</Label>
            <Input
              id="update-logo"
              type="file"
              accept="image/*"
              name="file"
              onChange={fileHandler}
              className="cursor-pointer"
            />
          </div>
          <Button
            disabled={loading}
            type="submit"
            className="bg-black text-white w-full hover:bg-orange-600 cursor-pointer"
          >
            {loading ? "Updating..." : "Update"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default UpdateCompany;
