import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  Tooltip,
  styled,
  useTheme,
  CircularProgress,
  Alert,
  Stack,
  Chip
} from "@mui/material";
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Today as TodayIcon,
  Event as EventIcon,
  Article as ArticleIcon,
  Schedule as ScheduleIcon,
  CalendarToday as CalendarTodayIcon
} from "@mui/icons-material";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useNavigate } from "react-router-dom";
import { getMeetingMinutesDaily } from "@api";

dayjs.extend(utc);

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

const ControlButton = styled(IconButton)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(1),
  color: theme.palette.primary.contrastText,
  borderColor: "rgba(255,255,255,0.4)",
  "&:hover": { backgroundColor: "rgba(255,255,255,0.15)" }
}));

const TimelineWrapper = styled(Box)(({ theme }) => ({
  position: "relative",
  paddingLeft: theme.spacing(4),
  "&::before": {
    content: '""',
    position: "absolute",
    left: "15px",
    top: 0,
    bottom: 0,
    width: "2px",
    backgroundColor: theme.palette.divider
  }
}));

const TimelineItem = styled(Paper)(({ theme }) => ({
  position: "relative",
  padding: theme.spacing(2.5),
  marginBottom: theme.spacing(2),
  borderRadius: theme.spacing(2),
  border: `1px solid ${theme.palette.divider}`,
  cursor: "pointer",
  transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
  "&::before": {
    content: '""',
    position: "absolute",
    left: "-28px",
    top: "50%",
    transform: "translateY(-50%)",
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    backgroundColor: theme.palette.primary.main,
    border: `2px solid ${theme.palette.background.paper}`,
    boxShadow: `0 0 0 2px ${theme.palette.primary.main}`
  },
  "&:hover": {
    transform: "translateX(4px)",
    boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
    borderColor: theme.palette.primary.light
  }
}));

const EmptyState = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(8),
  color: theme.palette.text.secondary
}));

// === Main Component ===
const MeetingMinutesDaily = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const today = dayjs.utc();
  const [selectedDate, setSelectedDate] = useState(today);
  const [minutesData, setMinutesData] = useState([]);

  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);

  const fetchMinutes = async (date) => {
    try {
      setIsError(false);
      const res = await getMeetingMinutesDaily(date.format("YYYY-MM-DD"));

      let data = [];
      if (Array.isArray(res)) data = res;
      else if (res && Array.isArray(res.data)) data = res.data;

      setMinutesData(data);
    } catch (err) {
      console.error("Error fetching daily minutes:", err);
      setIsError(true);
      setError(err);
    } finally {
    }
  };

  useEffect(() => {
    fetchMinutes(selectedDate);
  }, [selectedDate]);

  const handlePreviousDay = () => setSelectedDate((d) => d.subtract(1, "day"));
  const handleNextDay = () => setSelectedDate((d) => d.add(1, "day"));
  const handleToday = () => setSelectedDate(dayjs.utc());

  const isToday = selectedDate.isSame(today, "day");

  if (isError) {
    return (
      <Container>
        <Alert severity="error">
          Error loading meeting minutes: {error?.message || "Failed to load data"}
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <Box sx={{ mb: 3 }}>
        <Breadcrumb
          routeSegments={[{ name: "Meeting Minutes", path: "/meeting-minutes" }, { name: "Daily" }]}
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
              Daily Meeting Minutes
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <ControlButton onClick={handlePreviousDay} size="small">
                <ChevronLeftIcon />
              </ControlButton>
              <Typography
                variant="h6"
                fontWeight={600}
                sx={{ opacity: 0.95, minWidth: 220, textAlign: "center" }}
              >
                {selectedDate.format("dddd, DD MMMM YYYY")}
              </Typography>
              <ControlButton onClick={handleNextDay} size="small">
                <ChevronRightIcon />
              </ControlButton>
              {!isToday && (
                <Button
                  size="small"
                  startIcon={<TodayIcon />}
                  onClick={handleToday}
                  sx={{
                    color: "white",
                    borderColor: "rgba(255,255,255,0.5)",
                    border: "1px solid",
                    borderRadius: 1.5,
                    "&:hover": { backgroundColor: "rgba(255,255,255,0.15)" }
                  }}
                >
                  Today
                </Button>
              )}
            </Stack>
          </Box>
          
        </Stack>
      </HeaderCard>

      <MainCard>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
          <Typography variant="h6" fontWeight={700}>
            {minutesData.length} Meeting{minutesData.length !== 1 ? "s" : ""} on this day
          </Typography>
          {isToday && (
            <Chip
              icon={<CalendarTodayIcon sx={{ fontSize: 14 }} />}
              label="Today"
              color="primary"
              size="small"
              sx={{ fontWeight: 600 }}
            />
          )}
        </Stack>

        {minutesData.length === 0 ? (
          <EmptyState>
            <ArticleIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
            <Typography variant="h6" fontWeight={600} gutterBottom>
              No meeting minutes
            </Typography>
            <Typography variant="body2">
              There are no meeting minutes recorded for this day.
            </Typography>
          </EmptyState>
        ) : (
          <TimelineWrapper>
            {minutesData.map((item) => (
              <TimelineItem
                key={item.id}
                elevation={0}
                onClick={() => navigate(`/minutes/${item.id}`)}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle1" fontWeight={700} gutterBottom noWrap>
                      {item.title}
                    </Typography>
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1 }}>
                      <ScheduleIcon sx={{ fontSize: 14, color: theme.palette.text.secondary }} />
                      <Typography variant="caption" color="text.secondary">
                        {dayjs.utc(item.meeting_date).format("HH:mm")}
                      </Typography>
                    </Stack>
                    {item.summary && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden"
                        }}
                      >
                        {item.summary}
                      </Typography>
                    )}
                  </Box>
                  <ArticleIcon
                    sx={{ fontSize: 20, color: theme.palette.primary.light, ml: 2, flexShrink: 0 }}
                  />
                </Stack>
              </TimelineItem>
            ))}
          </TimelineWrapper>
        )}
      </MainCard>
    </Container>
  );
};

export default MeetingMinutesDaily;
