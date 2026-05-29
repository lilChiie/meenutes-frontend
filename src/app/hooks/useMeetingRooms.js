import { useQuery } from "@tanstack/react-query";
import { getMeetingRooms } from "@api";

export const useMeetingRooms = () => {
  return useQuery({
    queryKey: ["meetingRooms"],
    queryFn: getMeetingRooms
  });
};
