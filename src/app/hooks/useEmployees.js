import { useQuery } from "@tanstack/react-query";
import { getEmployees } from "@api";

export const useEmployees = (search) => {
  return useQuery({
    queryKey: ["employees", search],
    queryFn: () => getEmployees(search),
    enabled: !!search && search.length >= 2,
    staleTime: 5 * 60 * 1000
  });
};
