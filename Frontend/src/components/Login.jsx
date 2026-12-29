import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { setLoading, setUser } from "../redux/authSlice";
import api, { setAuthToken } from "@/utils/api";

const Login = () => {
  const [inputs, setInputs] = useState({
    email: "",
    password: "",
    role: "student",
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading } = useSelector((store) => store.auth);

  const onChangeHandler = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!inputs.email.trim() || !inputs.password || !inputs.role) {
      toast.error("Please fill in email, password, and role");
      return;
    }

    try {
      dispatch(setLoading(true));
      const response = await api.post("/api/user/signin", {
        email: inputs.email.trim(),
        password: inputs.password,
        role: inputs.role,
      });

      if (response.data.success) {
        if (response.data.token) {
          setAuthToken(response.data.token);
        }
        dispatch(setUser(response.data.user));
        toast.success(response.data.message);
        navigate(response.data.user?.role === "recruiter" ? "/admin/companies" : "/");
      } else {
        toast.error(response.data.message || "Login failed");
      }
    } catch (error) {
      console.log("error in login", error);
      toast.error(error.response?.data?.message || "Unable to login. Please try again.");
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="flex justify-center items-center mx-auto mt-16 px-4">
      <form
        onSubmit={submitHandler}
        className="w-full max-w-md mx-auto shadow-md border border-gray-200 rounded-xl p-6 flex flex-col gap-4 bg-white"
      >
        <h2 className="text-xl font-semibold text-center">Login to your account</h2>
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            name="email"
            value={inputs.email}
            onChange={onChangeHandler}
            type="email"
            placeholder="Enter your email"
            required
          />
        </div>
        <div className="grid w-full items-center gap-1.5">
          <Label htmlFor="login-password">Password</Label>
          <Input
            id="login-password"
            name="password"
            value={inputs.password}
            onChange={onChangeHandler}
            type="password"
            placeholder="Enter your password"
            required
          />
        </div>
        <div className="flex items-center justify-between">
          <RadioGroup className="flex items-center gap-6 my-2">
            <div className="flex items-center space-x-2">
              <input
                id="login-role-student"
                onChange={onChangeHandler}
                type="radio"
                value="student"
                name="role"
                checked={inputs.role === "student"}
                className="cursor-pointer accent-orange-600"
              />
              <Label htmlFor="login-role-student" className="cursor-pointer">
                Student
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                id="login-role-recruiter"
                onChange={onChangeHandler}
                type="radio"
                value="recruiter"
                name="role"
                checked={inputs.role === "recruiter"}
                className="cursor-pointer accent-orange-600"
              />
              <Label htmlFor="login-role-recruiter" className="cursor-pointer">
                Recruiter
              </Label>
            </div>
          </RadioGroup>
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="bg-black text-white w-full hover:bg-orange-600 cursor-pointer"
        >
          {loading ? "Logging in, please wait..." : "Login"}
        </Button>
        <p className="text-sm text-center text-gray-600">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="text-blue-600 hover:underline font-medium">
            Signup
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;