import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "@base-ui/react/button";
import { setSearchedQuery } from "../redux/jobSlice";

const Category = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const categories = [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "React JS",
    "UI/UX Designer",
    "Web Developer",
    "Node.js",
  ];

  const handleCategoryClick = (category) => {
    const trimmed = category.trim();
    dispatch(setSearchedQuery(trimmed));
    navigate(`/jobs?keyword=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="w-full mx-auto py-12 flex justify-center items-center px-12">
      <Carousel className="w-full max-w-2xl">
        <CarouselContent>
          {categories.map((category, index) => (
            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3 flex justify-center">
              <Button
                type="button"
                onClick={() => handleCategoryClick(category)}
                className="flex justify-center items-center h-9 px-4 bg-orange-600 text-white rounded-full hover:bg-orange-700 cursor-pointer whitespace-nowrap text-sm"
              >
                {category}
              </Button>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
};

export default Category;
