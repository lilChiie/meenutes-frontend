import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  Avatar,
  Divider,
  CircularProgress,
  Alert,
  styled,
  useTheme
} from "@mui/material";
import {
  Event as EventIcon,
  Schedule as ScheduleIcon,
  MeetingRoom as RoomIcon,
  Person as PersonIcon,
  PlayArrow as PlayIcon,
  AccessTime as TimeIcon
} from "@mui/icons-material";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useNavigate } from "react-router-dom";
import { getMeetings, getMeetingsMonthly } from "@api";
import useAuth from "app/hooks/useAuth";

dayjs.extend(utc);

const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: { margin: "16px" },
  "& .breadcrumb": {
    marginBottom: "30px",
    [theme.breakpoints.down("sm")]: { marginBottom: "16px" }
  }
}));

const MeetingCard = styled(Card)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  transition: "all 0.3s ease-in-out",
  "&:hover": {
    boxShadow: theme.shadows[8],
    transform: "translateY(-4px)"
  }
}));

const Analytics = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [meetingsData, setMeetingsData] = useState([]);
  const [monthlyMeetingsData, setMonthlyMeetingsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);

  // Fetch today's meetings and monthly meetings
  useEffect(() => {
    const fetchMeetingsData = async () => {
      try {
        setIsLoading(true);
        setIsError(false);

        console.log("📅 Fetching today's meetings...");
        const todayRes = await getMeetings();
        console.log("✅ Today's meetings response:", todayRes);

        console.log("📅 Fetching monthly meetings...");
        const currentMonth = dayjs.utc().month() + 1;
        const currentYear = dayjs.utc().year();
        const monthlyRes = await getMeetingsMonthly(currentMonth, currentYear);
        console.log("✅ Monthly meetings response:", monthlyRes);

        // Handle different possible response structures for today's meetings
        let todayMeetings = [];
        if (Array.isArray(todayRes)) {
          todayMeetings = todayRes;
        } else if (Array.isArray(todayRes?.data)) {
          todayMeetings = todayRes.data;
        } else if (Array.isArray(todayRes?.data?.data)) {
          todayMeetings = todayRes.data.data;
        } else if (Array.isArray(todayRes?.meetings)) {
          todayMeetings = todayRes.meetings;
        } else {
          console.warn("⚠️ Unexpected today's response structure:", todayRes);
          todayMeetings = [];
        }

        // Handle different possible response structures for monthly meetings
        let monthlyMeetings = [];
        if (Array.isArray(monthlyRes)) {
          monthlyMeetings = monthlyRes;
        } else if (Array.isArray(monthlyRes?.data)) {
          monthlyMeetings = monthlyRes.data;
        } else if (Array.isArray(monthlyRes?.data?.data)) {
          monthlyMeetings = monthlyRes.data.data;
        } else if (Array.isArray(monthlyRes?.meetings)) {
          monthlyMeetings = monthlyRes.meetings;
        } else {
          console.warn("⚠️ Unexpected monthly response structure:", monthlyRes);
          monthlyMeetings = [];
        }

        console.log("✅ Final processed today's meetings:", todayMeetings);
        console.log("✅ Final processed monthly meetings:", monthlyMeetings);
        setMeetingsData(todayMeetings);
        setMonthlyMeetingsData(monthlyMeetings);
      } catch (err) {
        console.error("❌ Error fetching meetings data:", err);
        setIsError(true);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMeetingsData();
  }, []);

  // Filter and sort meetings for current user
  const userTodaysMeetings = useMemo(() => {
    if (!meetingsData || !user) return [];

    const today = dayjs.utc().format("YYYY-MM-DD");

    const userMeetings = meetingsData.filter((meeting) => {
      const meetingDate = meeting.start_date_time.includes("T")
        ? dayjs.utc(meeting.start_date_time).format("YYYY-MM-DD")
        : dayjs.utc(meeting.start_date_time, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD");

      return meeting.author_name === user.username && meetingDate === today;
    });

    // Sort by start time (earliest first)
    return userMeetings.sort((a, b) => {
      const timeA = a.start_date_time.includes("T")
        ? dayjs.utc(a.start_date_time)
        : dayjs.utc(a.start_date_time, "YYYY-MM-DD HH:mm");
      const timeB = b.start_date_time.includes("T")
        ? dayjs.utc(b.start_date_time)
        : dayjs.utc(b.start_date_time, "YYYY-MM-DD HH:mm");

      return timeA.diff(timeB);
    });
  }, [meetingsData, user]);

  // Filter monthly meetings for current user
  const userMonthlyMeetings = useMemo(() => {
    if (!monthlyMeetingsData || !user) return [];

    return monthlyMeetingsData.filter((meeting) => {
      return meeting.author_name === user.username;
    });
  }, [monthlyMeetingsData, user]);

  const handleStartMeeting = (meetingId) => {
    navigate(`/meeting/start?id=${meetingId}`);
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

  if (isLoading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Loading today's meetings...</Typography>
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
      <Box className="breadcrumb">
        <Breadcrumb
          routeSegments={[{ name: "Dashboard", path: "/dashboard" }, { name: "Analytics" }]}
        />
      </Box>

      <MainCard>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 0.5 }}>
            Today's Meetings
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your scheduled meetings for {dayjs.utc().format("dddd, MMMM D, YYYY")}
          </Typography>
        </Box>

        {userTodaysMeetings.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 4,
              color: theme.palette.text.secondary
            }}
          >
            <EventIcon sx={{ fontSize: 48, opacity: 0.3, mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              No meetings scheduled for today
            </Typography>
            <Typography variant="body2">You have a free day ahead!</Typography>
          </Box>
        ) : (
          <Box>
            {userTodaysMeetings.slice(0, 2).map((meeting, index) => (
              <MeetingCard key={meeting.meeting_id} elevation={2}>
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      mb: 2
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: theme.palette[getStatusColor(meeting.status_id)].main,
                          width: 40,
                          height: 40
                        }}
                      >
                        <EventIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                          {meeting.meeting_title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {meeting.meeting_purpose || "No description"}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      label={getStatusLabel(meeting.status_id)}
                      color={getStatusColor(meeting.status_id)}
                      size="small"
                    />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box
                    sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                  >
                    <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <TimeIcon sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                        <Typography variant="body2" color="text.secondary">
                          {meeting.start_date_time.includes("T")
                            ? dayjs.utc(meeting.start_date_time).format("HH:mm")
                            : dayjs
                                .utc(meeting.start_date_time, "YYYY-MM-DD HH:mm")
                                .format("HH:mm")}{" "}
                          -{" "}
                          {meeting.end_date_time.includes("T")
                            ? dayjs.utc(meeting.end_date_time).format("HH:mm")
                            : dayjs.utc(meeting.end_date_time, "YYYY-MM-DD HH:mm").format("HH:mm")}
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <RoomIcon sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                        <Typography variant="body2" color="text.secondary">
                          {meeting.room_name || "No room assigned"}
                        </Typography>
                      </Box>
                    </Box>

                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<PlayIcon />}
                      onClick={() => handleStartMeeting(meeting.meeting_id)}
                      size="small"
                    >
                      Start
                    </Button>
                  </Box>
                </CardContent>
              </MeetingCard>
            ))}

            {userTodaysMeetings.length > 2 && (
              <Box sx={{ textAlign: "center", mt: 2 }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate("/Meeting/Day")}
                  sx={{ minWidth: 120 }}
                >
                  View All ({userTodaysMeetings.length})
                </Button>
              </Box>
            )}
          </Box>
        )}

        {/* Quick Stats Section */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Quick Stats
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 2
            }}
          >
            {/* Today's Stats */}
            <Card elevation={1}>
              <CardContent sx={{ textAlign: "center", py: 2 }}>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700, color: theme.palette.primary.main }}
                >
                  {userTodaysMeetings.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Today's Meetings
                </Typography>
              </CardContent>
            </Card>

            <Card elevation={1}>
              <CardContent sx={{ textAlign: "center", py: 2 }}>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700, color: theme.palette.warning.main }}
                >
                  {userTodaysMeetings.filter((m) => m.status_id === 1).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Upcoming Today
                </Typography>
              </CardContent>
            </Card>

            {/* Monthly Stats */}
            <Card elevation={1}>
              <CardContent sx={{ textAlign: "center", py: 2 }}>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700, color: theme.palette.secondary.main }}
                >
                  {userMonthlyMeetings.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  This Month
                </Typography>
              </CardContent>
            </Card>

            <Card elevation={1}>
              <CardContent sx={{ textAlign: "center", py: 2 }}>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700, color: theme.palette.warning.main }}
                >
                  {userMonthlyMeetings.filter((m) => m.status_id === 1).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Scheduled This Month
                </Typography>
              </CardContent>
            </Card>

            <Card elevation={1}>
              <CardContent sx={{ textAlign: "center", py: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.info.main }}>
                  {userMonthlyMeetings
                    .reduce((total, meeting) => {
                      const start = meeting.start_date_time.includes("T")
                        ? dayjs.utc(meeting.start_date_time)
                        : dayjs.utc(meeting.start_date_time, "YYYY-MM-DD HH:mm");
                      const end = meeting.end_date_time.includes("T")
                        ? dayjs.utc(meeting.end_date_time)
                        : dayjs.utc(meeting.end_date_time, "YYYY-MM-DD HH:mm");
                      return total + end.diff(start, "hour", true);
                    }, 0)
                    .toFixed(1)}
                  h
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Hours This Month
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Quick Actions */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Quick Actions
          </Typography>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<EventIcon />}
              onClick={() => navigate("/booking/add")}
            >
              Create Meeting
            </Button>
            <Button
              variant="outlined"
              startIcon={<ScheduleIcon />}
              onClick={() => navigate("/booking/daily")}
            >
              View Daily Schedule
            </Button>
            <Button
              variant="outlined"
              startIcon={<RoomIcon />}
              onClick={() => navigate("/Meeting/Month")}
            >
              View Calendar
            </Button>
          </Box>
        </Box>
      </MainCard>
    </Container>
  );
};

export default Analytics;
