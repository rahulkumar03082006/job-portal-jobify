import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { setUser } from "../redux/authSlice";
import api from "@/utils/api";

const getInitialInputs = (user) => {
  const profileObj =
    typeof user?.profile === "object" && user?.profile ? user.profile : {};
  const skillsList = Array.isArray(profileObj.skills)
    ? profileObj.skills
    : Array.isArray(user?.skills)
    ? user.skills
    : [];
  return {
    name: user?.name || "",
    email: user?.email || "",
    bio: profileObj.bio || user?.bio || "",
    skills: skillsList.join(", "),
    phoneNumber: user?.phoneNumber || "",
    file: null,
  };
};

const UpdateProfileModel = ({ isOpen, setIsOpen }) => {
  const { user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [inputs, setInputs] = useState(() => getInitialInputs(user));

  if (!isOpen) return null;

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
    formData.append("email", inputs.email.trim());
    formData.append("phoneNumber", inputs.phoneNumber.trim());
    formData.append("bio", inputs.bio);
    formData.append("skills", inputs.skills);
    if (inputs.file) {
      formData.append("file", inputs.file);
    }

    try {
      setLoading(true);
      const response = await api.put("/api/user/update", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (response.data.success) {
        dispatch(setUser(response.data.user));
        toast.success("Profile updated successfully");
        setIsOpen(false);
      } else {
        toast.error(response.data.message || "Failed to update profile");
      }
    } catch (error) {
      console.log("error in updating profile", error);
      toast.error(error.response?.data?.message || "Unable to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form onSubmit={submitHandler} className="w-full max-w-md">
        <div className="bg-white p-6 rounded-xl shadow-lg w-full">
          <h2 className="text-lg font-semibold mb-4">Update Profile</h2>
          <input
            name="name"
            onChange={onChangeHandler}
            value={inputs.name}
            type="text"
            placeholder="Enter your name"
            className="w-full border p-2 rounded mb-3"
          />
          <input
            name="email"
            onChange={onChangeHandler}
            value={inputs.email}
            type="email"
            placeholder="Enter your email"
            className="w-full border p-2 rounded mb-3"
          />
          <input
            name="phoneNumber"
            onChange={onChangeHandler}
            value={inputs.phoneNumber}
            type="tel"
            placeholder="Enter your Phone Number"
            className="w-full border p-2 rounded mb-3"
          />
          <input
            name="bio"
            onChange={onChangeHandler}
            value={inputs.bio}
            type="text"
            placeholder="Enter your bio"
            className="w-full border p-2 rounded mb-3"
          />
          <input
            name="skills"
            onChange={onChangeHandler}
            value={inputs.skills}
            type="text"
            placeholder="Skills (comma separated, e.g. React, Node.js)"
            className="w-full border p-2 rounded mb-3"
          />
          <input
            onChange={fileHandler}
            accept="application/pdf"
            type="file"
            className="w-full border p-2 rounded mb-4"
          />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 cursor-pointer disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default UpdateProfileModel;