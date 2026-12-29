import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Search } from "lucide-react";
import { Button } from "./ui/button";
import { setSearchedQuery } from "../redux/jobSlice";

const Hero = () => {
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    dispatch(setSearchedQuery(trimmed));
    navigate(trimmed ? `/jobs?keyword=${encodeURIComponent(trimmed)}` : "/jobs");
  };

  return (
    <div className="w-full mx-auto flex flex-col items-center text-center px-4">
      <h2 className="mt-12 text-orange-500 mx-auto text-3xl font-bold">
        Welcome to our website :)
      </h2>
      <h1 className="mt-8 text-4xl font-bold max-w-3xl">
        Search, Apply &amp;{" "}
        <span className="text-yellow-600">Get the right job for yourself</span>
      </h1>
      <p className="mt-5 max-w-2xl text-gray-600">
        Explore thousands of job opportunities, connect with top companies, and
        take the next step towards your dream career.
      </p>
      <form
        onSubmit={handleSearch}
        className="w-full max-w-md mx-auto mt-6 flex items-center"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search jobs by title, skill, or location"
          className="flex-1 border-2 border-black rounded-l-full px-5 py-2 outline-none focus:border-orange-500"
        />
        <Button
          type="submit"
          className="border rounded-r-full px-6 py-[22px] hover:bg-orange-700 bg-orange-600 text-white flex items-center gap-2"
        >
          <Search className="w-4 h-4" />
          Search
        </Button>
      </form>
    </div>
  );
};

export default Hero;
