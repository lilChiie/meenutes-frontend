import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  Chip,
  Tooltip,
  styled,
  useTheme,
  useMediaQuery,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Stack
} from "@mui/material";
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Today as TodayIcon,
  Event as EventIcon,
  Schedule as ScheduleIcon,
  MeetingRoom as RoomIcon,
  Person as PersonIcon
} from "@mui/icons-material";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import localeData from "dayjs/plugin/localeData";
import { useNavigate } from "react-router-dom";
import { getMeetingsMonthly } from "@api";
import { useMeetingRooms } from "app/hooks/useMeetingRooms";

dayjs.extend(utc);
dayjs.extend(localeData);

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

const CalendarGrid = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(7, 1fr)",
  gap: 0,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(2),
  overflow: "hidden",
  backgroundColor: theme.palette.background.paper,
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
}));

const DayHeader = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1.5),
  textAlign: "center",
  fontWeight: 700,
  fontSize: "0.75rem",
  backgroundColor: theme.palette.grey[100],
  color: theme.palette.text.primary,
  borderBottom: `1px solid ${theme.palette.divider}`,
  textTransform: "uppercase",
  letterSpacing: "1px"
}));

const CalendarDay = styled(Paper)(({ theme, isWeekend, isToday, hasMeetings, isCurrentMonth }) => ({
  minHeight: "120px",
  padding: theme.spacing(1.5),
  cursor: hasMeetings ? "pointer" : "default",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  position: "relative",
  backgroundColor: !isCurrentMonth
    ? theme.palette.grey[50]
    : isWeekend
    ? theme.palette.grey[25]
    : theme.palette.background.paper,
  borderRight: `1px solid ${theme.palette.divider}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
  "&:nth-of-type(7n)": {
    borderRight: "none"
  },
  "&:hover": {
    backgroundColor: !isCurrentMonth
      ? theme.palette.grey[100]
      : isWeekend
      ? theme.palette.grey[50]
      : hasMeetings
      ? theme.palette.action.hover
      : theme.palette.background.paper,
    transform: hasMeetings ? "translateY(-2px)" : "none",
    boxShadow: hasMeetings ? "0 4px 12px rgba(0,0,0,0.1)" : "none",
    zIndex: hasMeetings ? 1 : 0
  },
  opacity: !isCurrentMonth ? 0.5 : 1
}));

const DayNumber = styled(Typography)(({ theme, isToday, isCurrentMonth }) => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: "32px",
  height: "32px",
  fontWeight: isToday ? 700 : 600,
  fontSize: "0.875rem",
  marginBottom: theme.spacing(0.5),
  borderRadius: "50%",
  backgroundColor: isToday ? theme.palette.primary.main : "transparent",
  color: isToday
    ? theme.palette.primary.contrastText
    : !isCurrentMonth
    ? theme.palette.text.disabled
    : theme.palette.text.primary,
  transition: "all 0.2s",
  boxShadow: isToday ? "0 2px 8px rgba(0,0,0,0.2)" : "none"
}));

const MeetingBadge = styled(Box)(({ theme, color }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(0.5),
  padding: theme.spacing(0.4, 1),
  marginBottom: theme.spacing(0.5),
  borderRadius: theme.spacing(1),
  fontSize: "0.7rem",
  fontWeight: 600,
  cursor: "pointer",
  transition: "all 0.2s",
  backgroundColor:
    color === "primary"
      ? `${theme.palette.primary.main}15`
      : color === "warning"
      ? `${theme.palette.warning.main}15`
      : color === "success"
      ? `${theme.palette.success.main}15`
      : color === "error"
      ? `${theme.palette.error.main}15`
      : theme.palette.grey[100],
  color:
    color === "primary"
      ? theme.palette.primary.main
      : color === "warning"
      ? theme.palette.warning.main
      : color === "success"
      ? theme.palette.success.main
      : color === "error"
      ? theme.palette.error.main
      : theme.palette.text.primary,
  border: `1px solid ${
    color === "primary"
      ? `${theme.palette.primary.main}30`
      : color === "warning"
      ? `${theme.palette.warning.main}30`
      : color === "success"
      ? `${theme.palette.success.main}30`
      : color === "error"
      ? `${theme.palette.error.main}30`
      : theme.palette.grey[300]
  }`,
  "&:hover": {
    backgroundColor:
      color === "primary"
        ? theme.palette.primary.main
        : color === "warning"
        ? theme.palette.warning.main
        : color === "success"
        ? theme.palette.success.main
        : color === "error"
        ? theme.palette.error.main
        : theme.palette.grey[400],
    color: theme.palette.common.white,
    transform: "translateX(2px)",
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
  },
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap"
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

const LegendBox = styled(Paper)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(3),
  marginTop: theme.spacing(3),
  padding: theme.spacing(2),
  borderRadius: theme.spacing(2),
  border: `1px solid ${theme.palette.divider}`,
  flexWrap: "wrap",
  justifyContent: "center",
  backgroundColor: theme.palette.grey[50]
}));

// === Main Component ===
const BookingMonthly = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [currentDate, setCurrentDate] = useState(dayjs.utc());
  const [selectedYear, setSelectedYear] = useState(dayjs.utc().year());
  const [selectedMonth, setSelectedMonth] = useState(dayjs.utc().month());
  const [meetingsData, setMeetingsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);
  const { data: rooms = [], isLoading: roomsLoading, isError: roomsError } = useMeetingRooms();
  const [selectedRoom, setSelectedRoom] = useState("");

  // Fetch meetings data from API
  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        setIsLoading(true);
        setIsError(false);

        const res = await getMeetingsMonthly(selectedMonth + 1, selectedYear);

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
        console.error("❌ Error fetching monthly meetings:", err);
        setIsError(true);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMeetings();
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    if (rooms.length > 0 && !selectedRoom) {
      setSelectedRoom(rooms[0].room_name);
    }
  }, [rooms, selectedRoom]);

  const calendarDays = useMemo(() => {
    const startOfMonth = dayjs.utc().year(selectedYear).month(selectedMonth).startOf("month");
    const endOfMonth = startOfMonth.endOf("month");
    const startOfCalendar = startOfMonth.startOf("week");
    const endOfCalendar = endOfMonth.endOf("week");

    const days = [];
    let currentDay = startOfCalendar;

    while (currentDay.isBefore(endOfCalendar) || currentDay.isSame(endOfCalendar, "day")) {
      days.push(currentDay);
      currentDay = currentDay.add(1, "day");
    }

    return days;
  }, [selectedYear, selectedMonth]);

  const meetingsByDate = useMemo(() => {
    if (!meetingsData || meetingsData.length === 0) return {};

    const filtered = meetingsData.filter((meeting) => {
      const matchRoom = selectedRoom ? meeting.room_name === selectedRoom : true;
      return matchRoom;
    });

    return filtered.reduce((acc, meeting) => {
      let meetingDate;

      if (meeting.start_date_time) {
        if (meeting.start_date_time.includes("T")) {
          meetingDate = dayjs.utc(meeting.start_date_time).format("YYYY-MM-DD");
        } else {
          meetingDate = dayjs.utc(meeting.start_date_time, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD");
        }
      } else {
        return acc;
      }

      if (!acc[meetingDate]) {
        acc[meetingDate] = [];
      }
      acc[meetingDate].push(meeting);
      return acc;
    }, {});
  }, [meetingsData, selectedRoom]);

  const handlePreviousMonth = () => {
    const newDate = currentDate.subtract(1, "month");
    setCurrentDate(newDate);
    setSelectedYear(newDate.year());
    setSelectedMonth(newDate.month());
  };

  const handleNextMonth = () => {
    const newDate = currentDate.add(1, "month");
    setCurrentDate(newDate);
    setSelectedYear(newDate.year());
    setSelectedMonth(newDate.month());
  };

  const handleToday = () => {
    const today = dayjs.utc();
    setCurrentDate(today);
    setSelectedYear(today.year());
    setSelectedMonth(today.month());
  };

  const handleMonthChange = (event) => {
    const month = event.target.value;
    setSelectedMonth(month);
    setCurrentDate(currentDate.month(month));
  };

  const handleYearChange = (event) => {
    const year = event.target.value;
    setSelectedYear(year);
    setCurrentDate(currentDate.year(year));
  };

  const handleMeetingClick = (meetingId, e) => {
    e.stopPropagation();
    navigate(`/meeting/detail?id=${meetingId}`);
  };

  const handleDayClick = (date) => {
    const dateString = date.format("YYYY-MM-DD");
    if (meetingsByDate[dateString] && meetingsByDate[dateString].length > 0) {
      const firstMeeting = meetingsByDate[dateString][0];
      navigate(`/meeting/detail?id=${firstMeeting.meeting_id}`);
    }
  };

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

  const monthOptions = dayjs.months().map((month, index) => ({
    value: index,
    label: month
  }));

  const yearOptions = Array.from({ length: 11 }, (_, i) => {
    const year = dayjs.utc().year() - 5 + i;
    return { value: year, label: year.toString() };
  });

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
              Meeting Calendar
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.95 }}>
              {dayjs().month(selectedMonth).format("MMMM YYYY")}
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
          <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center">
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Month</InputLabel>
              <Select value={selectedMonth} label="Month" onChange={handleMonthChange}>
                {monthOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 100 }}>
              <InputLabel>Year</InputLabel>
              <Select value={selectedYear} label="Year" onChange={handleYearChange}>
                {yearOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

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
          </Stack>

          {/* Date Navigation */}
          <Stack direction="row" spacing={0.5} alignItems="center">
            <ControlButton onClick={handlePreviousMonth} size="small">
              <ChevronLeftIcon />
            </ControlButton>
            <Button
              variant="outlined"
              startIcon={<TodayIcon />}
              onClick={handleToday}
              sx={{ borderRadius: 1.5, px: 2, fontWeight: 500 }}
            >
              This Month
            </Button>
            <ControlButton onClick={handleNextMonth} size="small">
              <ChevronRightIcon />
            </ControlButton>
          </Stack>
        </Stack>

        {/* Calendar */}
        <CalendarGrid>
          {/* Day Headers */}
          {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(
            (day) => (
              <DayHeader key={day}>{isMobile ? day.slice(0, 3) : day}</DayHeader>
            )
          )}

          {/* Calendar Days */}
          {calendarDays.map((day, index) => {
            const dayString = day.format("YYYY-MM-DD");
            const dayMeetings = meetingsByDate[dayString] || [];
            const isCurrentMonth = day.month() === selectedMonth;
            const isToday = day.isSame(dayjs.utc(), "day");
            const isWeekend = day.day() === 0 || day.day() === 6;
            const hasMeetings = dayMeetings.length > 0;

            return (
              <CalendarDay
                key={index}
                isWeekend={isWeekend}
                isToday={isToday}
                hasMeetings={hasMeetings}
                isCurrentMonth={isCurrentMonth}
                onClick={() => handleDayClick(day)}
                elevation={0}
              >
                <DayNumber isToday={isToday} isCurrentMonth={isCurrentMonth}>
                  {day.date()}
                </DayNumber>

                <Box sx={{ mt: 0.5, maxHeight: "85px", overflow: "hidden" }}>
                  {dayMeetings.slice(0, 3).map((meeting) => (
                    <Tooltip
                      key={meeting.meeting_id}
                      title={
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                            {meeting.meeting_title}
                          </Typography>
                          <Typography variant="caption" display="block" sx={{ mb: 0.5 }}>
                            <ScheduleIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: "middle" }} />
                            {meeting.start_date_time.includes("T")
                              ? dayjs.utc(meeting.start_date_time).format("HH:mm")
                              : dayjs
                                  .utc(meeting.start_date_time, "YYYY-MM-DD HH:mm")
                                  .format("HH:mm")}{" "}
                            -{" "}
                            {meeting.end_date_time.includes("T")
                              ? dayjs.utc(meeting.end_date_time).format("HH:mm")
                              : dayjs
                                  .utc(meeting.end_date_time, "YYYY-MM-DD HH:mm")
                                  .format("HH:mm")}
                          </Typography>
                          <Typography variant="caption" display="block" sx={{ mb: 0.5 }}>
                            <RoomIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: "middle" }} />
                            {meeting.room_name || "No room"}
                          </Typography>
                          <Typography variant="caption" display="block">
                            <PersonIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: "middle" }} />
                            {meeting.author_name}
                          </Typography>
                        </Box>
                      }
                      arrow
                      placement="right"
                    >
                      <MeetingBadge
                        color={getStatusColor(meeting.status_id)}
                        onClick={(e) => handleMeetingClick(meeting.meeting_id, e)}
                      >
                        <ScheduleIcon sx={{ fontSize: 12 }} />
                        <span>
                          {meeting.start_date_time.includes("T")
                            ? dayjs.utc(meeting.start_date_time).format("HH:mm")
                            : dayjs
                                .utc(meeting.start_date_time, "YYYY-MM-DD HH:mm")
                                .format("HH:mm")}
                        </span>
                        <span style={{ marginLeft: 4 }}>{meeting.meeting_title}</span>
                      </MeetingBadge>
                    </Tooltip>
                  ))}

                  {dayMeetings.length > 3 && (
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        textAlign: "center",
                        color: theme.palette.primary.main,
                        fontWeight: 700,
                        mt: 0.5,
                        fontSize: "0.7rem"
                      }}
                    >
                      +{dayMeetings.length - 3} more
                    </Typography>
                  )}
                </Box>
              </CalendarDay>
            );
          })}
        </CalendarGrid>

        {/* Legend */}
        <LegendBox elevation={0}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                backgroundColor: theme.palette.primary.main,
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
              }}
            />
            <Typography variant="body2" fontWeight={600}>
              Today
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 24,
                height: 24,
                backgroundColor: `${theme.palette.primary.main}15`,
                border: `2px solid ${theme.palette.primary.main}30`,
                borderRadius: 1
              }}
            />
            <Typography variant="body2" fontWeight={600}>
              Scheduled
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 24,
                height: 24,
                backgroundColor: `${theme.palette.warning.main}15`,
                border: `2px solid ${theme.palette.warning.main}30`,
                borderRadius: 1
              }}
            />
            <Typography variant="body2" fontWeight={600}>
              In Progress
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 24,
                height: 24,
                backgroundColor: `${theme.palette.success.main}15`,
                border: `2px solid ${theme.palette.success.main}30`,
                borderRadius: 1
              }}
            />
            <Typography variant="body2" fontWeight={600}>
              Completed
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 24,
                height: 24,
                backgroundColor: `${theme.palette.error.main}15`,
                border: `2px solid ${theme.palette.error.main}30`,
                borderRadius: 1
              }}
            />
            <Typography variant="body2" fontWeight={600}>
              Cancelled
            </Typography>
          </Stack>
        </LegendBox>
      </MainCard>
    </Container>
  );
};

export default BookingMonthly;
