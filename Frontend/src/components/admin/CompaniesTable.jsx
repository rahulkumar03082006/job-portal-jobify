import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { Edit } from "lucide-react";

const CompaniesTable = () => {
  const { companies } = useSelector((store) => store.company);
  const companyList = Array.isArray(companies) ? companies : [];
  const navigate = useNavigate();

  return (
    <div className="w-full mx-auto mt-5 px-4">
      <div className="max-w-5xl mx-auto rounded-md border-2 border-gray-200 p-4">
        {companyList.length === 0 ? (
          <p className="text-gray-600 text-center py-6">
            No companies yet. Click &quot;Create New&quot; to add your first company.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-base font-semibold">Logo</TableHead>
                <TableHead className="text-base font-semibold">Name</TableHead>
                <TableHead className="text-base font-semibold">Description</TableHead>
                <TableHead className="text-base font-semibold">Website</TableHead>
                <TableHead className="text-base font-semibold">Location</TableHead>
                <TableHead className="text-base font-semibold">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {companyList.map((company) => (
                <TableRow key={company._id}>
                  <TableCell className="text-base font-medium">
                    <Avatar>
                      {company?.logo ? (
                        <AvatarImage src={company.logo} alt={company.name} />
                      ) : null}
                      <AvatarFallback>
                        {(company?.name || "C").charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="text-base font-medium">{company.name}</TableCell>
                  <TableCell className="text-base font-medium">{company.description || "-"}</TableCell>
                  <TableCell className="text-base font-medium">{company.website || "-"}</TableCell>
                  <TableCell className="text-base font-medium">{company.location || "-"}</TableCell>
                  <TableCell className="text-base font-medium">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/update/company/${company._id}`)}
                      aria-label={`Edit ${company.name}`}
                      className="cursor-pointer hover:text-orange-600"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export default CompaniesTable;
