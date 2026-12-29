import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { setLoading } from "../redux/authSlice";
import api from "@/utils/api";

const Signup = () => {
  const [inputs, setInputs] = useState({
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: "student",
    file: null,
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading } = useSelector((store) => store.auth);

  const onChangeHandler = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fileHandler = (e) => {
    setInputs((prev) => ({ ...prev, file: e.target.files?.[0] || null }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (
      !inputs.name.trim() ||
      !inputs.email.trim() ||
      !inputs.phoneNumber.trim() ||
      !inputs.password ||
      !inputs.role
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (inputs.password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    const formData = new FormData();
    formData.append("name", inputs.name.trim());
    formData.append("email", inputs.email.trim());
    formData.append("password", inputs.password);
    formData.append("role", inputs.role);
    formData.append("phoneNumber", inputs.phoneNumber.trim());
    if (inputs.file) {
      formData.append("file", inputs.file);
    }

    try {
      dispatch(setLoading(true));
      const response = await api.post("/api/user/signup", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (response.data.success) {
        toast.success(response.data.message);
        navigate("/login");
      } else {
        toast.error(response.data.message || "Signup failed");
      }
    } catch (error) {
      console.log("error in signup", error);
      toast.error(error.response?.data?.message || "Unable to create account. Please try again.");
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="flex justify-center items-center mx-auto mt-12 px-4 pb-12">
      <form
        onSubmit={submitHandler}
        className="w-full max-w-md mx-auto shadow-md border border-gray-200 rounded-xl p-6 flex flex-col gap-4 bg-white"
      >
        <h2 className="text-xl font-semibold text-center">Create your account</h2>
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="signup-name">Name</Label>
          <Input
            id="signup-name"
            name="name"
            value={inputs.name}
            onChange={onChangeHandler}
            type="text"
            placeholder="Enter your name"
            required
          />
        </div>
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
            name="email"
            value={inputs.email}
            onChange={onChangeHandler}
            type="email"
            placeholder="Enter your email"
            required
          />
        </div>
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="signup-phone">Phone Number</Label>
          <Input
            id="signup-phone"
            name="phoneNumber"
            value={inputs.phoneNumber}
            onChange={onChangeHandler}
            type="tel"
            placeholder="Enter your number"
            required
          />
        </div>
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="signup-password">Password</Label>
          <Input
            id="signup-password"
            name="password"
            value={inputs.password}
            onChange={onChangeHandler}
            type="password"
            placeholder="Enter your password (min 6 chars)"
            required
          />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <RadioGroup className="flex items-center gap-5 my-1">
            <div className="flex items-center space-x-2">
              <input
                id="signup-role-student"
                onChange={onChangeHandler}
                type="radio"
                value="student"
                name="role"
                checked={inputs.role === "student"}
                className="cursor-pointer accent-orange-600"
              />
              <Label htmlFor="signup-role-student" className="cursor-pointer">
                Student
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                id="signup-role-recruiter"
                onChange={onChangeHandler}
                type="radio"
                value="recruiter"
                name="role"
                checked={inputs.role === "recruiter"}
                className="cursor-pointer accent-orange-600"
              />
              <Label htmlFor="signup-role-recruiter" className="cursor-pointer">
                Recruiter
              </Label>
            </div>
          </RadioGroup>
        </div>
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="signup-file">Profile Photo (optional)</Label>
          <Input
            id="signup-file"
            onChange={fileHandler}
            accept="image/*"
            type="file"
            name="file"
            className="cursor-pointer"
          />
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="bg-black text-white w-full hover:bg-orange-600 cursor-pointer"
        >
          {loading ? "Creating account, please wait..." : "Signup"}
        </Button>
        <p className="text-sm text-center text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline font-medium">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;