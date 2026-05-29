import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  Chip,
  Card,
  CardContent,
  styled,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Alert,
  Divider,
  Avatar,
  Stack,
  Grid2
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
  AccessTime as TimeIcon,
  Group as GroupIcon
} from "@mui/icons-material";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import weekOfYear from "dayjs/plugin/weekOfYear";
import { useNavigate } from "react-router-dom";
import { getMeetingsWeekly } from "@api";
import { useMeetingRooms } from "app/hooks/useMeetingRooms";

dayjs.extend(isoWeek);
dayjs.extend(weekOfYear);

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

const WeekDayCard = styled(Card, {
  shouldForwardProp: (prop) => prop !== "isToday"
})(({ theme, isToday }) => ({
  marginBottom: theme.spacing(2.5),
  borderRadius: theme.spacing(2),
  overflow: "hidden",
  border: `1px solid ${theme.palette.divider}`,
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  position: "relative",
  "&::before": {
    content: '""',
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "4px",
    backgroundColor: isToday ? theme.palette.primary.main : "transparent"
  },
  "&:hover": {
    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
    transform: "translateY(-2px)"
  }
}));

const DayHeader = styled(Box, {
  shouldForwardProp: (prop) => prop !== "isToday" && prop !== "isWeekend"
})(({ theme, isToday, isWeekend }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(2.5),
  backgroundColor: isToday
    ? `${theme.palette.primary.main}10`
    : isWeekend
    ? theme.palette.grey[50]
    : theme.palette.background.paper,
  borderBottom: `1px solid ${theme.palette.divider}`
}));

const MeetingCard = styled(Paper, {
  shouldForwardProp: (prop) => prop !== "status"
})(({ theme, status }) => ({
  padding: theme.spacing(2),
  marginBottom: theme.spacing(1.5),
  cursor: "pointer",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  borderRadius: theme.spacing(1.5),
  border: `1px solid ${theme.palette.divider}`,
  position: "relative",
  overflow: "hidden",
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
    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
    transform: "translateX(4px)",
    backgroundColor: theme.palette.action.hover
  },
  "&:last-child": {
    marginBottom: 0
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
const MeetingListWeekly = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [currentWeek, setCurrentWeek] = useState(dayjs());
  const [meetingsData, setMeetingsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);
  const { data: rooms = [], isLoading: roomsLoading, isError: roomsError } = useMeetingRooms();
  const [selectedRoom, setSelectedRoom] = useState("");

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        setIsLoading(true);
        setIsError(false);

        const weekStart = currentWeek.startOf("week").format("YYYY-MM-DD");
        const res = await getMeetingsWeekly({ week_start: weekStart });

        let meetings = [];
        if (Array.isArray(res)) {
          meetings = res;
        } else if (Array.isArray(res?.data)) {
          meetings = res.data;
        } else if (Array.isArray(res?.data?.data)) {
          meetings = res.data.data;
        } else if (Array.isArray(res?.meetings)) {
          meetings = res.meetings;
        } else {
          meetings = [];
        }

        setMeetingsData(meetings);
      } catch (err) {
        console.error("❌ Error:", err);
        setIsError(true);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMeetings();
  }, [currentWeek]);

  useEffect(() => {
    if (rooms.length > 0 && !selectedRoom) {
      setSelectedRoom(rooms[0].room_name);
    }
  }, [rooms, selectedRoom]);

  const weekDays = useMemo(() => {
    const startOfWeek = currentWeek.startOf("week");
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(startOfWeek.add(i, "day"));
    }
    return days;
  }, [currentWeek]);

  const meetingsByDate = useMemo(() => {
    if (!meetingsData || meetingsData.length === 0) return {};

    const filtered = meetingsData.filter((meeting) => {
      const matchRoom = selectedRoom ? meeting.room_name === selectedRoom : true;
      return matchRoom;
    });

    const grouped = filtered.reduce((acc, meeting) => {
      const meetingDate = dayjs(meeting.start_date_time).format("YYYY-MM-DD");
      if (!acc[meetingDate]) acc[meetingDate] = [];
      acc[meetingDate].push(meeting);
      return acc;
    }, {});

    Object.keys(grouped).forEach((date) => {
      grouped[date].sort((a, b) => dayjs(a.start_date_time).diff(dayjs(b.start_date_time)));
    });

    return grouped;
  }, [meetingsData, selectedRoom]);

  const handlePreviousWeek = () => setCurrentWeek(currentWeek.subtract(1, "week"));
  const handleNextWeek = () => setCurrentWeek(currentWeek.add(1, "week"));
  const handleToday = () => setCurrentWeek(dayjs());
  const handleMeetingClick = (id) => navigate(`/meeting/detail?id=${id}`);

  const getStatusColor = (statusId) => {
    switch (Number(statusId)) {
      case 1:
        return "primary";
      case 2:
        return "warning";
      case 3:
        return "success";
      case 4:
        return "error";
      default:
        return "default";
    }
  };

  const getStatusLabel = (statusId) => {
    switch (Number(statusId)) {
      case 1:
        return "Scheduled";
      case 2:
        return "In Progress";
      case 3:
        return "Completed";
      case 4:
        return "Cancelled";
      default:
        return "Unknown";
    }
  };

  const getWeekStats = () => {
    let total = 0;
    let completed = 0;
    let inProgress = 0;
    let upcoming = 0;
    let totalDuration = 0;
    let totalAttendees = 0;

    weekDays.forEach((day) => {
      const dayStr = day.format("YYYY-MM-DD");
      const dayMeetings = meetingsByDate[dayStr] || [];

      total += dayMeetings.length;
      completed += dayMeetings.filter((m) => m.status_id === 3).length;
      inProgress += dayMeetings.filter((m) => m.status_id === 2).length;
      upcoming += dayMeetings.filter((m) => m.status_id === 1).length;

      dayMeetings.forEach((m) => {
        const start = dayjs(m.start_date_time);
        const end = dayjs(m.end_date_time);
        totalDuration += end.diff(start, "minute");
        totalAttendees += m.attendances?.length || 0;
      });
    });

    return { total, completed, inProgress, upcoming, totalDuration, totalAttendees };
  };

  const stats = getWeekStats();

  if (isLoading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Loading meetings...</Typography>
        </Box>
      </Container>
    );
  }

  if (isError) {
    return (
      <Container>
        <Alert severity="error">
          Error loading meetings: {error?.message || "Failed to load meetings"}
        </Alert>
      </Container>
    );
  }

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
              Weekly Meeting Schedule
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.95 }}>
              {weekDays[0].format("MMM D")} - {weekDays[6].format("MMM D, YYYY")}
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
              label={`Week ${currentWeek.week()} of ${currentWeek.year()}`}
              color="primary"
              variant="outlined"
              size="medium"
            />
            <Chip
              icon={<EventIcon />}
              label={`${stats.total} ${stats.total === 1 ? "Meeting" : "Meetings"}`}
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
              <ControlButton onClick={handlePreviousWeek} size="small">
                <ChevronLeftIcon />
              </ControlButton>
              <Button
                variant="outlined"
                startIcon={<TodayIcon />}
                onClick={handleToday}
                sx={{ borderRadius: 1.5, px: 2, fontWeight: 500 }}
              >
                This Week
              </Button>
              <ControlButton onClick={handleNextWeek} size="small">
                <ChevronRightIcon />
              </ControlButton>
            </Stack>
          </Stack>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        {/* Weekly List */}
        <Box>
          {weekDays.map((day, index) => {
            const dayString = day.format("YYYY-MM-DD");
            const dayMeetings = meetingsByDate[dayString] || [];
            const isToday = day.isSame(dayjs(), "day");
            const isWeekend = day.day() === 0 || day.day() === 6;

            return (
              <WeekDayCard key={index} isToday={isToday} elevation={0}>
                <DayHeader isToday={isToday} isWeekend={isWeekend}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar
                      sx={{
                        bgcolor: isToday ? theme.palette.primary.main : theme.palette.grey[400],
                        width: 48,
                        height: 48,
                        fontWeight: 700,
                        fontSize: "1.25rem"
                      }}
                    >
                      {day.date()}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        {day.format("dddd")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {day.format("MMMM D, YYYY")}
                      </Typography>
                    </Box>
                  </Stack>
                  <Chip
                    label={`${dayMeetings.length} ${
                      dayMeetings.length === 1 ? "Meeting" : "Meetings"
                    }`}
                    color={isToday ? "primary" : "default"}
                    size="small"
                    sx={{ fontWeight: 600 }}
                  />
                </DayHeader>

                <CardContent sx={{ p: 2.5 }}>
                  {dayMeetings.length === 0 ? (
                    <Box textAlign="center" py={4}>
                      <EventIcon
                        sx={{
                          fontSize: 64,
                          opacity: 0.2,
                          mb: 2,
                          color: theme.palette.text.secondary
                        }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        No meetings scheduled
                      </Typography>
                    </Box>
                  ) : (
                    <Box>
                      {dayMeetings.map((meeting) => (
                        <MeetingCard
                          key={meeting.meeting_id}
                          status={meeting.status_id}
                          elevation={0}
                          onClick={() => handleMeetingClick(meeting.meeting_id)}
                        >
                          <Stack direction="row" alignItems="flex-start" spacing={2} sx={{ pl: 1 }}>
                            <Avatar
                              sx={{
                                bgcolor: theme.palette[getStatusColor(meeting.status_id)].main,
                                width: 40,
                                height: 40
                              }}
                            >
                              <ScheduleIcon sx={{ fontSize: 20 }} />
                            </Avatar>

                            <Box flex={1}>
                              <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="flex-start"
                                mb={1}
                                spacing={2}
                              >
                                <Typography variant="h6" fontWeight={600}>
                                  {meeting.meeting_title}
                                </Typography>
                                <Chip
                                  label={getStatusLabel(meeting.status_id)}
                                  color={getStatusColor(meeting.status_id)}
                                  size="small"
                                  sx={{ fontWeight: 600 }}
                                />
                              </Stack>

                              <Typography variant="body2" color="text.secondary" mb={1.5}>
                                {meeting.meeting_purpose || "No description"}
                              </Typography>

                              <Stack direction="row" spacing={3} flexWrap="wrap">
                                <Stack direction="row" alignItems="center" spacing={0.5}>
                                  <TimeIcon
                                    sx={{ fontSize: 18, color: theme.palette.text.secondary }}
                                  />
                                  <Typography variant="body2" color="text.secondary">
                                    {dayjs(meeting.start_date_time).format("HH:mm")} -{" "}
                                    {dayjs(meeting.end_date_time).format("HH:mm")}
                                  </Typography>
                                </Stack>

                                <Stack direction="row" alignItems="center" spacing={0.5}>
                                  <RoomIcon
                                    sx={{ fontSize: 18, color: theme.palette.text.secondary }}
                                  />
                                  <Typography variant="body2" color="text.secondary">
                                    {meeting.room_name || "No room"}
                                  </Typography>
                                </Stack>

                                <Stack direction="row" alignItems="center" spacing={0.5}>
                                  <PersonIcon
                                    sx={{ fontSize: 18, color: theme.palette.text.secondary }}
                                  />
                                  <Typography variant="body2" color="text.secondary">
                                    {meeting.author_name}
                                  </Typography>
                                </Stack>

                                <Stack direction="row" alignItems="center" spacing={0.5}>
                                  <GroupIcon
                                    sx={{ fontSize: 18, color: theme.palette.text.secondary }}
                                  />
                                  <Typography variant="body2" color="text.secondary">
                                    {meeting.attendances?.length || 0} people
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Stack>
                        </MeetingCard>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </WeekDayCard>
            );
          })}
        </Box>
      </MainCard>
    </Container>
  );
};

export default MeetingListWeekly;
