import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { setUser } from "../../redux/authSlice";
import api, { setAuthToken } from "@/utils/api";

const Navbar = () => {
  const { user } = useSelector((store) => store.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const logoutHandler = async () => {
    try {
      await api.get("/api/user/logout");
      toast.success("Logged out successfully");
    } catch (error) {
      console.log("error in logout", error);
    } finally {
      setAuthToken(null);
      dispatch(setUser(null));
      navigate("/");
    }
  };

  const photoSrc =
    typeof user?.profile === "string"
      ? user.profile
      : user?.profile?.profilePhoto || "";
  const bioText =
    typeof user?.profile === "object"
      ? user?.profile?.bio || user?.bio || ""
      : user?.bio || "";
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="border-b border-gray-100 px-4">
      <div className="flex items-center justify-between py-3">
        <div>
          <Link to={user?.role === "recruiter" ? "/admin/companies" : "/"}>
            <h2 className="text-3xl font-bold text-orange-600">Jobify</h2>
          </Link>
        </div>

        <div>
          <ul className="flex items-center gap-6 font-medium">
            {user?.role === "recruiter" ? (
              <>
                <li>
                  <Link to="/admin/companies" className="hover:text-orange-600">
                    Companies
                  </Link>
                </li>
                <li>
                  <Link to="/admin/jobs" className="hover:text-orange-600">
                    Jobs
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/" className="hover:text-orange-600">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/jobs" className="hover:text-orange-600">
                    Jobs
                  </Link>
                </li>
                <li>
                  <Link to="/explore" className="hover:text-orange-600">
                    Explore
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="flex gap-3 items-center">
          {!user ? (
            <>
              <Link to="/login">
                <Button className="bg-orange-500 text-white hover:bg-orange-700 rounded-lg px-5 py-2 cursor-pointer">
                  Login
                </Button>
              </Link>
              <Link to="/signup">
                <Button className="rounded-lg px-5 py-2 cursor-pointer">
                  Signup
                </Button>
              </Link>
            </>
          ) : (
            <Popover>
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    className="flex h-10 w-10 items-center justify-center rounded-full border-0 bg-transparent p-0 shadow-none cursor-pointer"
                    aria-label="Open profile"
                  >
                    <Avatar className="h-10 w-10 cursor-pointer">
                      {photoSrc ? (
                        <AvatarImage
                          src={photoSrc}
                          alt={user?.name || "User"}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                      <AvatarFallback>{userInitial}</AvatarFallback>
                    </Avatar>
                  </button>
                }
              />
              <PopoverContent className="w-72">
                <h2 className="text-lg font-semibold text-gray-800">
                  {user?.name}
                </h2>
                {bioText && (
                  <p className="mt-1 text-sm text-gray-600">{bioText}</p>
                )}
                <div className="mt-3 flex gap-2">
                  <Link to="/profile">
                    <Button variant="link" className="p-0 h-auto cursor-pointer">
                      Profile
                    </Button>
                  </Link>
                  <Button
                    type="button"
                    onClick={logoutHandler}
                    variant="link"
                    className="p-0 h-auto text-red-600 cursor-pointer"
                  >
                    Logout
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;