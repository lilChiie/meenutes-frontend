import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Card,
  CardContent,
  styled,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Alert,
  Divider,
  Grid2,
  Paper,
  Stack
} from "@mui/material";
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Today as TodayIcon,
  Event as EventIcon,
  Schedule as ScheduleIcon,
  MeetingRoom as RoomIcon,
  Person as PersonIcon,
  CalendarMonth as CalendarIcon,
  Group as GroupIcon,
  Description as DescriptionIcon,
  AccessTime as TimeIcon
} from "@mui/icons-material";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { getMeetingsDaily } from "@api";
import utc from "dayjs/plugin/utc";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import { useMeetingRooms } from "app/hooks/useMeetingRooms";

dayjs.extend(utc);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

// === Styled Components ===
const Container = styled("div")(({ theme }) => ({
  padding: theme.spacing(3),
  [theme.breakpoints.down("sm")]: { padding: theme.spacing(2) }
}));

const HeaderCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  marginBottom: theme.spacing(3),
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  color: theme.palette.primary.contrastText,
  borderRadius: theme.spacing(2),
  boxShadow: "0 8px 32px rgba(0,0,0,0.1)"
}));

const TimelineContainer = styled(Box)(({ theme }) => ({
  position: "relative",
  paddingLeft: theme.spacing(3),
  [theme.breakpoints.down("sm")]: { paddingLeft: theme.spacing(2) }
}));

const TimelineLine = styled(Box)(({ theme }) => ({
  position: "absolute",
  left: "12px",
  top: 0,
  bottom: 0,
  width: "2px",
  backgroundColor: theme.palette.divider,
  [theme.breakpoints.down("sm")]: { left: "8px" }
}));

const TimelineDot = styled(Box)(({ theme, status }) => ({
  position: "absolute",
  left: "4px",
  top: "28px",
  width: "20px",
  height: "20px",
  borderRadius: "50%",
  backgroundColor:
    status === 1
      ? theme.palette.primary.main
      : status === 2
      ? theme.palette.warning.main
      : status === 3
      ? theme.palette.success.main
      : status === 4
      ? theme.palette.error.main
      : theme.palette.grey[400],
  border: `3px solid ${theme.palette.background.paper}`,
  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
  zIndex: 2,
  [theme.breakpoints.down("sm")]: {
    left: "0px",
    width: "16px",
    height: "16px"
  }
}));

const TimeLabel = styled(Typography)(({ theme }) => ({
  fontSize: "0.875rem",
  fontWeight: 600,
  color: theme.palette.text.secondary,
  backgroundColor: theme.palette.background.paper,
  padding: theme.spacing(0.5, 1.5),
  borderRadius: theme.spacing(1),
  display: "inline-block",
  marginBottom: theme.spacing(1),
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
}));

const MeetingCard = styled(Card)(({ theme, status, isPast }) => ({
  marginBottom: theme.spacing(2.5),
  borderRadius: theme.spacing(2),
  position: "relative",
  cursor: "pointer",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  opacity: isPast ? 0.7 : 1,
  overflow: "hidden",
  border: `1px solid ${theme.palette.divider}`,
  "&::before": {
    content: '""',
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "4px",
    backgroundColor:
      status === 1
        ? theme.palette.primary.main
        : status === 2
        ? theme.palette.warning.main
        : status === 3
        ? theme.palette.success.main
        : status === 4
        ? theme.palette.error.main
        : theme.palette.grey[400]
  },
  "&:hover": {
    transform: "translateX(4px)",
    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
    opacity: 1
  }
}));

const StatsCard = styled(Card)(({ theme }) => ({
  height: "100%",
  borderRadius: theme.spacing(2),
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  border: `1px solid ${theme.palette.divider}`,
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0 12px 24px rgba(0,0,0,0.1)"
  }
}));

const ControlButton = styled(IconButton)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(1),
  "&:hover": {
    backgroundColor: theme.palette.action.hover
  }
}));

const RoomFilterBox = styled(Paper)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  padding: theme.spacing(1, 2),
  borderRadius: theme.spacing(1.5),
  border: `1px solid ${theme.palette.divider}`,
  transition: "all 0.2s",
  "&:hover": {
    borderColor: theme.palette.primary.main,
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
  }
}));

// === Main Component ===
const MeetingListDaily = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [meetingsData, setMeetingsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);
  const { data: rooms = [], isLoading: roomsLoading, isError: roomsError } = useMeetingRooms();
  const [selectedRoom, setSelectedRoom] = useState("");

  // === Fetch meetings ===
  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        setIsLoading(true);
        setIsError(false);
        const response = await getMeetingsDaily();
        const data = response?.data || response || [];
        setMeetingsData(data);
      } catch (err) {
        console.error("❌ Error fetching meetings:", err);
        setIsError(true);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMeetings();
  }, []);

  useEffect(() => {
    if (rooms.length > 0 && !selectedRoom) {
      setSelectedRoom(rooms[0].room_name);
    }
  }, [rooms, selectedRoom]);

  // === Filter meetings by date ===
  const dailyMeetings = useMemo(() => {
    const dateString = selectedDate.format("YYYY-MM-DD");
    const filtered = (meetingsData || [])
      .filter((meeting) => {
        const meetingDate = dayjs.utc(meeting.start_date_time).format("YYYY-MM-DD");
        const matchDate = meetingDate === dateString;
        const matchRoom = selectedRoom ? meeting.room_name === selectedRoom : true;
        return matchDate && matchRoom;
      })
      .sort((a, b) => dayjs.utc(a.start_date_time).diff(dayjs.utc(b.start_date_time)));
    return filtered;
  }, [meetingsData, selectedDate, selectedRoom]);

  // === Helpers ===
  const handlePreviousDay = () => {
    const newDate = selectedDate.subtract(1, "day");
    if (newDate.isBefore(dayjs().subtract(14, "day"))) return;
    setSelectedDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = selectedDate.add(1, "day");
    if (newDate.isAfter(dayjs().add(14, "day"))) return;
    setSelectedDate(newDate);
  };

  const handleToday = () => setSelectedDate(dayjs());
  const handleMeetingClick = (id) => navigate(`/meeting/detail?id=${id}`);
  const isMeetingPast = (m) => dayjs.utc(m.end_date_time).isBefore(dayjs());

  const getStatusColor = (id) =>
    id === 1
      ? "primary"
      : id === 2
      ? "warning"
      : id === 3
      ? "success"
      : id === 4
      ? "error"
      : "default";

  const getStatusLabel = (id) =>
    id === 1
      ? "Scheduled"
      : id === 2
      ? "In Progress"
      : id === 3
      ? "Completed"
      : id === 4
      ? "Cancelled"
      : "Unknown";

  const getMeetingDuration = (m) => {
    const start = dayjs.utc(m.start_date_time);
    const end = dayjs.utc(m.end_date_time);
    const duration = end.diff(start, "minute");
    if (duration >= 60) {
      const h = Math.floor(duration / 60);
      const mLeft = duration % 60;
      return mLeft > 0 ? `${h}h ${mLeft}m` : `${h}h`;
    }
    return `${duration}m`;
  };

  const getStats = () => {
    const total = dailyMeetings.length;
    const completed = dailyMeetings.filter((m) => m.status_id === 3).length;
    const inProgress = dailyMeetings.filter((m) => m.status_id === 2).length;
    const upcoming = dailyMeetings.filter((m) => m.status_id === 1).length;
    const cancelled = dailyMeetings.filter((m) => m.status_id === 4).length;
    const totalDuration = dailyMeetings.reduce((sum, m) => {
      const start = dayjs.utc(m.start_date_time);
      const end = dayjs.utc(m.end_date_time);
      return sum + end.diff(start, "minute");
    }, 0);
    const totalAttendees = dailyMeetings.reduce(
      (sum, m) => sum + (m.attendances ? m.attendances.length : 0),
      0
    );
    return { total, completed, inProgress, upcoming, cancelled, totalDuration, totalAttendees };
  };

  const stats = getStats();
  const isToday = selectedDate.isSame(dayjs(), "day");

  // === Render ===
  if (isLoading)
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Loading meetings...</Typography>
        </Box>
      </Container>
    );

  if (isError)
    return (
      <Container>
        <Alert severity="error">
          Error loading meetings: {error?.message || "Failed to load meetings"}
        </Alert>
      </Container>
    );

  return (
    <Container>
      <Box sx={{ mb: 3 }}>
        <Breadcrumb
          routeSegments={[
            { name: "Day", path: "/Meeting/Day" },
            { name: "Week", path: "/Meeting/Week" },
            { name: "Month", path: "/Meeting/Month" },
            { name: "Daily Meeting List" }
          ]}
        />
      </Box>

      {/* Header */}
      <HeaderCard elevation={0}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Daily Meeting Schedule
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.95 }}>
              {selectedDate.format("dddd, MMMM D, YYYY")}
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="large"
            startIcon={<EventIcon />}
            onClick={() => navigate("/booking/add")}
            sx={{
              backgroundColor: "white",
              color: theme.palette.primary.main,
              fontWeight: 600,
              px: 3,
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.95)",
                boxShadow: "0 6px 16px rgba(0,0,0,0.2)"
              }
            }}
          >
            Create Meeting
          </Button>
        </Stack>
      </HeaderCard>

      <MainCard>
        {/* Navigation Controls */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 3 }}
        >
          <Stack direction="row" spacing={1.5} flexWrap="wrap">
            <Chip
              icon={<CalendarIcon />}
              label={isToday ? "Today" : selectedDate.format("MMM D, YYYY")}
              color={isToday ? "primary" : "default"}
              variant="outlined"
              size="medium"
            />
            <Chip
              icon={<EventIcon />}
              label={`${dailyMeetings.length} ${
                dailyMeetings.length === 1 ? "Meeting" : "Meetings"
              }`}
              color="secondary"
              variant="outlined"
              size="medium"
            />
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            {/* Room Filter */}
            <RoomFilterBox elevation={0}>
              <RoomIcon sx={{ fontSize: 20, color: theme.palette.text.secondary }} />
              <select
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                style={{
                  border: "none",
                  outline: "none",
                  fontSize: "0.875rem",
                  fontFamily: theme.typography.fontFamily,
                  color: theme.palette.text.primary,
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  minWidth: "140px",
                  fontWeight: 500
                }}
                disabled={roomsLoading}
              >
                {rooms.map((room) => (
                  <option key={room.room_id} value={room.room_name}>
                    {room.room_name}
                  </option>
                ))}
              </select>
            </RoomFilterBox>

            {/* Date Navigation */}
            <Stack direction="row" spacing={0.5} alignItems="center">
              <ControlButton
                onClick={handlePreviousDay}
                disabled={selectedDate.isSameOrBefore(dayjs().subtract(14, "day"), "day")}
                size="small"
              >
                <ChevronLeftIcon />
              </ControlButton>
              <Button
                variant="outlined"
                startIcon={<TodayIcon />}
                onClick={handleToday}
                sx={{ borderRadius: 1.5, px: 2, fontWeight: 500 }}
              >
                Today
              </Button>
              <ControlButton
                onClick={handleNextDay}
                disabled={selectedDate.isSameOrAfter(dayjs().add(14, "day"), "day")}
                size="small"
              >
                <ChevronRightIcon />
              </ControlButton>
            </Stack>
          </Stack>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        {/* Meeting Timeline */}
        {dailyMeetings.length === 0 ? (
          <Box textAlign="center" py={8}>
            <EventIcon
              sx={{ fontSize: 80, opacity: 0.2, mb: 2, color: theme.palette.text.secondary }}
            />
            <Typography variant="h5" fontWeight={600} color="text.secondary" gutterBottom>
              No meetings scheduled
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              {isToday
                ? "You have a free day ahead!"
                : `No meetings on ${selectedDate.format("MMMM D, YYYY")}`}
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<EventIcon />}
              onClick={() => navigate("/booking/add")}
              sx={{ px: 4 }}
            >
              Schedule a Meeting
            </Button>
          </Box>
        ) : (
          <TimelineContainer>
            <TimelineLine />
            {dailyMeetings.map((meeting) => {
              const isPast = isMeetingPast(meeting);
              const start = dayjs.utc(meeting.start_date_time);
              const end = dayjs.utc(meeting.end_date_time);

              return (
                <Box key={meeting.meeting_id} sx={{ position: "relative", mb: 3, pl: 2 }}>
                  <TimelineDot status={meeting.status_id} />
                  <TimeLabel>{start.format("HH:mm")}</TimeLabel>

                  <MeetingCard
                    status={meeting.status_id}
                    isPast={isPast}
                    elevation={0}
                    onClick={() => handleMeetingClick(meeting.meeting_id)}
                  >
                    <CardContent sx={{ pl: 3 }}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        mb={2}
                        spacing={2}
                      >
                        <Box flex={1}>
                          <Typography variant="h6" fontWeight={600} gutterBottom>
                            {meeting.meeting_title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {start.format("HH:mm")} - {end.format("HH:mm")} (
                            {getMeetingDuration(meeting)})
                          </Typography>
                        </Box>
                        <Chip
                          label={getStatusLabel(meeting.status_id)}
                          color={getStatusColor(meeting.status_id)}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </Stack>

                      <Stack direction="row" alignItems="flex-start" spacing={1} mb={2}>
                        <DescriptionIcon
                          sx={{ fontSize: 18, color: theme.palette.text.secondary, mt: 0.3 }}
                        />
                        <Typography variant="body2" color="text.secondary">
                          {meeting.meeting_purpose || "No description"}
                        </Typography>
                      </Stack>

                      <Divider sx={{ my: 2 }} />

                      <Grid2 container spacing={2}>
                        <Grid2 item xs={12} sm={4}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <RoomIcon sx={{ fontSize: 18, color: theme.palette.text.secondary }} />
                            <Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                fontWeight={600}
                              >
                                Room
                              </Typography>
                              <Typography variant="body2" fontWeight={500}>
                                {meeting.room_name || "No room"}
                              </Typography>
                            </Box>
                          </Stack>
                        </Grid2>

                        <Grid2 item xs={12} sm={4}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <PersonIcon
                              sx={{ fontSize: 18, color: theme.palette.text.secondary }}
                            />
                            <Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                fontWeight={600}
                              >
                                Organizer
                              </Typography>
                              <Typography variant="body2" fontWeight={500}>
                                {meeting.author_name || "Unknown"}
                              </Typography>
                            </Box>
                          </Stack>
                        </Grid2>

                        <Grid2 item xs={12} sm={4}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <GroupIcon sx={{ fontSize: 18, color: theme.palette.text.secondary }} />
                            <Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                fontWeight={600}
                              >
                                Attendees
                              </Typography>
                              <Typography variant="body2" fontWeight={500}>
                                {meeting.attendances?.length || 0} people
                              </Typography>
                            </Box>
                          </Stack>
                        </Grid2>
                      </Grid2>
                    </CardContent>
                  </MeetingCard>
                </Box>
              );
            })}
          </TimelineContainer>
        )}
      </MainCard>
    </Container>
  );
};

export default MeetingListDaily;
