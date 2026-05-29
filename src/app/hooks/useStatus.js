import { useQuery } from "@tanstack/react-query";
import { getStatus } from "@api";

export const useStatus = () => {
  return useQuery({
    queryKey: ["Status"],
    queryFn: getStatus
  });
};
