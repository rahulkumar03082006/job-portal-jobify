import { useState } from "react";
import { Contact, Edit, Mail } from "lucide-react";
import { useSelector } from "react-redux";
import { Badge } from "@/components/ui/badge";
import AppliedJobs from "./AppliedJobs";
import UpdateProfileModel from "./UpdateProfileModel";

const isSafeHref = (url) => {
  if (!url || typeof url !== "string") return false;
  return /^(https?:\/\/|data:application\/pdf)/i.test(url.trim());
};

const Profile = () => {
  const { user } = useSelector((store) => store.auth);
  const [isOpen, setIsOpen] = useState(false);

  const profileObj = typeof user?.profile === "object" && user?.profile ? user.profile : {};
  const photoSrc =
    typeof user?.profile === "string"
      ? user.profile
      : profileObj.profilePhoto || "";
  const bioText = profileObj.bio || user?.bio || "";
  const skills = Array.isArray(profileObj.skills)
    ? profileObj.skills
    : Array.isArray(user?.skills)
    ? user.skills
    : [];
  const resumeUrl = profileObj.resume || "";
  const resumeName = profileObj.resumeName || "";

  if (!user) {
    return (
      <div className="my-16 text-center text-gray-600">
        Please login to view your profile.
      </div>
    );
  }

  return (
    <div className="my-12 w-full px-4">
      <div className="p-6 rounded-xl shadow-lg border border-gray-200 max-w-2xl mx-auto bg-white">
        <div className="flex justify-between items-start gap-4">
          <div className="flex gap-4 items-center">
            {photoSrc ? (
              <img
                src={photoSrc}
                alt={user.name || "Profile"}
                className="w-14 h-14 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-orange-100 text-orange-600 font-bold text-xl flex items-center justify-center shrink-0">
                {(user.name || "U").charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-gray-900 text-xl font-bold">{user.name}</h1>
              {bioText && (
                <p className="text-sm text-gray-600 max-w-md mt-0.5">{bioText}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Edit profile"
            className="p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <Edit className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2 my-5">
          <div className="flex gap-3 items-center text-gray-700">
            <Mail className="w-5 h-5" />
            <p>{user.email}</p>
          </div>
          <div className="flex gap-3 items-center text-gray-700">
            <Contact className="w-5 h-5" />
            <p>{user.phoneNumber}</p>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Skills</h2>
          {skills.length === 0 ? (
            <p className="text-sm text-gray-500">No skills added yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map((item, index) => (
                <Badge
                  key={index}
                  className="bg-orange-600 text-white rounded-full hover:bg-orange-700"
                >
                  {item}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5">
          <h3 className="text-gray-800 text-lg font-semibold">Resume</h3>
          {resumeUrl && isSafeHref(resumeUrl) ? (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline text-blue-700 font-medium text-sm"
            >
              {resumeName || "View Resume"}
            </a>
          ) : (
            <p className="text-sm text-gray-500">No resume uploaded yet.</p>
          )}
        </div>
      </div>

      {user.role === "student" && <AppliedJobs />}
      {isOpen && (
        <UpdateProfileModel key={user._id || "edit"} isOpen={isOpen} setIsOpen={setIsOpen} />
      )}
    </div>
  );
};

export default Profile;