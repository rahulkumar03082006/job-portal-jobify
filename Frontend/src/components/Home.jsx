import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Hero from "./Hero";
import Category from "./Category";
import LatestJobs from "./LatestJobs";
import Footer from "./Footer";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useSelector((store) => store.auth);

  useEffect(() => {
    if (user?.role === "recruiter") {
      navigate("/admin/companies");
    }
  }, [user?.role, navigate]);

  return (
    <div>
      <Hero />
      <Category />
      <LatestJobs />
      <Footer />
    </div>
  );
};

export default Home;