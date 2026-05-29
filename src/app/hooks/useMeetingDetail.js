import { useQuery } from "@tanstack/react-query";
import { getMeetingDetail } from "@api";

export const useMeetingDetail = (id) => {
  return useQuery({
    queryKey: ["meetingDetail", id],
    queryFn: () => getMeetingDetail(id),
    enabled: !!id
  });
};
