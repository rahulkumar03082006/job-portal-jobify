import { useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const FilterJob = ({ filters, onFilterChange, onReset }) => {
  const filterData = useMemo(
    () => [
      {
        key: "location",
        filterType: "Location",
        array: ["Bengaluru", "Mumbai", "Hyderabad", "Pune", "Delhi", "Chennai", "Kolkata", "Remote"],
      },
      {
        key: "industry",
        filterType: "Role / Industry",
        array: [
          "Frontend Developer",
          "Backend Developer",
          "Full Stack Developer",
          "UI/UX Designer",
          "Software Engineer",
        ],
      },
      {
        key: "salary",
        filterType: "Salary (LPA)",
        array: ["0-10 LPA", "10-15 LPA", "15-20 LPA", "20+ LPA"],
      },
    ],
    []
  );

  const hasActiveFilters = Boolean(filters.location || filters.industry || filters.salary);

  return (
    <div className="p-4 border border-gray-200 rounded-xl bg-white shadow-sm">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Filter Jobs</h1>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="link"
            onClick={onReset}
            className="text-orange-600 text-sm p-0 h-auto cursor-pointer"
          >
            Clear
          </Button>
        )}
      </div>
      <hr className="w-full my-3" />
      {filterData.map((item) => (
        <div key={item.key} className="mb-4">
          <h2 className="text-base font-bold mb-2">{item.filterType}</h2>
          {item.array.map((option) => {
            const id = `${item.key}-${option}`;
            return (
              <div className="flex gap-2 items-center my-1.5" key={option}>
                <input
                  type="radio"
                  name={item.key}
                  value={option}
                  id={id}
                  checked={filters[item.key] === option}
                  onChange={() => onFilterChange(item.key, option)}
                  className="cursor-pointer accent-orange-600"
                />
                <Label className="font-medium cursor-pointer text-sm" htmlFor={id}>
                  {option}
                </Label>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default FilterJob;
