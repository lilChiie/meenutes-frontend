import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  Tooltip,
  styled,
  useTheme,
  useMediaQuery,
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
  Schedule as ScheduleIcon
} from "@mui/icons-material";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import isoWeek from "dayjs/plugin/isoWeek";
import { useNavigate } from "react-router-dom";
import { getMeetingMinutesWeekly } from "@api";

dayjs.extend(utc);
dayjs.extend(isoWeek);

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

const WeekGrid = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(7, 1fr)",
  gap: 0,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(2),
  overflow: "hidden",
  backgroundColor: theme.palette.background.paper,
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  minWidth: "700px"
}));

const DayHeader = styled(Box, {
  shouldForwardProp: (p) => p !== "isToday"
})(({ theme, isToday }) => ({
  padding: theme.spacing(1.5),
  textAlign: "center",
  backgroundColor: isToday ? theme.palette.primary.main : theme.palette.grey[100],
  color: isToday ? "#fff" : theme.palette.text.primary,
  borderBottom: `1px solid ${theme.palette.divider}`,
  borderRight: `1px solid ${theme.palette.divider}`,
  "&:last-child": { borderRight: "none" }
}));

const DayColumn = styled(Paper, {
  shouldForwardProp: (p) => !["isToday", "isWeekend", "hasMinutes"].includes(p)
})(({ theme, isToday, isWeekend, hasMinutes }) => ({
  minHeight: "420px",
  padding: theme.spacing(1.5),
  borderRight: `1px solid ${theme.palette.divider}`,
  borderRadius: 0,
  backgroundColor: isToday
    ? "rgba(33, 150, 243, 0.04)"
    : isWeekend
      ? theme.palette.grey[50]
      : theme.palette.background.paper,
  "&:last-child": { borderRight: "none" },
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1),
  cursor: hasMinutes ? "pointer" : "default",
  transition: "background-color 0.2s"
}));

const MinuteCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(1.5),
  borderRadius: theme.spacing(1.5),
  border: `1px solid rgba(33, 150, 243, 0.25)`,
  backgroundColor: "rgba(33, 150, 243, 0.07)",
  cursor: "pointer",
  transition: "all 0.2s",
  "&:hover": {
    backgroundColor: "rgba(33, 150, 243, 0.15)",
    transform: "translateY(-2px)",
    boxShadow: "0 4px 12px rgba(33,150,243,0.15)"
  }
}));

const ControlButton = styled(IconButton)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(1),
  "&:hover": { backgroundColor: theme.palette.action.hover }
}));

const CalendarWrapper = styled(Box)(({ theme }) => ({
  overflowX: "auto",
  marginBottom: theme.spacing(2),
  "&::-webkit-scrollbar": { height: "8px" },
  "&::-webkit-scrollbar-track": { backgroundColor: theme.palette.grey[100], borderRadius: "4px" },
  "&::-webkit-scrollbar-thumb": { backgroundColor: theme.palette.grey[400], borderRadius: "4px" }
}));

// === Main Component ===
const MeetingMinutesWeekly = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const today = dayjs.utc();
  // Track current week via a date anchor (Monday of the week)
  const [weekAnchor, setWeekAnchor] = useState(today.startOf("isoWeek"));
  const [minutesData, setMinutesData] = useState([]);

  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);

  const currentYear = weekAnchor.year();
  const currentWeek = weekAnchor.isoWeek();

  const fetchMinutes = async (year, week) => {
    try {
      setIsError(false);

      const res = await getMeetingMinutesWeekly(year, week);

      let data = [];
      if (Array.isArray(res)) data = res;
      else if (res && Array.isArray(res.data)) data = res.data;

      setMinutesData(data);
    } catch (err) {
      console.error("Error fetching weekly minutes:", err);
      setIsError(true);
      setError(err);
    } finally {
    }
  };

  useEffect(() => {
    fetchMinutes(currentYear, currentWeek);
  }, [currentYear, currentWeek]);

  // Build 7 days of the current week (Mon–Sun)
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => weekAnchor.add(i, "day"));
  }, [weekAnchor]);

  // Group minutes by date
  const minutesByDate = useMemo(() => {
    return minutesData.reduce((acc, item) => {
      if (!item.meeting_date) return acc;
      const parsed = dayjs.utc(item.meeting_date);
      if (!parsed.isValid()) return acc;
      const key = parsed.format("YYYY-MM-DD");
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  }, [minutesData]);

  const handlePreviousWeek = () => setWeekAnchor((d) => d.subtract(1, "week"));
  const handleNextWeek = () => setWeekAnchor((d) => d.add(1, "week"));
  const handleThisWeek = () => setWeekAnchor(today.startOf("isoWeek"));

  const weekStart = weekAnchor.format("DD MMM");
  const weekEnd = weekAnchor.add(6, "day").format("DD MMM YYYY");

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
          routeSegments={[
            { name: "Meeting Minutes", path: "/meeting-minutes" },
            { name: "Weekly" }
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
              Weekly Meeting Minutes
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.95 }}>
              Week {currentWeek} · {weekStart} – {weekEnd}
            </Typography>
          </Box>
        </Stack>
      </HeaderCard>

      <MainCard>
        {/* Navigation */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 3 }}
        >
          <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
            {minutesData.length} minute{minutesData.length !== 1 ? "s" : ""} this week
          </Typography>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <ControlButton onClick={handlePreviousWeek} size="small">
              <ChevronLeftIcon />
            </ControlButton>
            <Button
              variant="outlined"
              startIcon={<TodayIcon />}
              onClick={handleThisWeek}
              sx={{ borderRadius: 1.5, px: 2, fontWeight: 500 }}
            >
              This Week
            </Button>
            <ControlButton onClick={handleNextWeek} size="small">
              <ChevronRightIcon />
            </ControlButton>
          </Stack>
        </Stack>

        {/* Week Grid */}
        <CalendarWrapper>
          <WeekGrid>
            {/* Headers */}
            {weekDays.map((day) => {
              const isToday = day.isSame(today, "day");
              const dayName = isMobile ? day.format("ddd") : day.format("dddd");
              return (
                <DayHeader key={day.format("YYYY-MM-DD")} isToday={isToday}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    sx={{ textTransform: "uppercase", letterSpacing: "0.5px", display: "block" }}
                  >
                    {dayName}
                  </Typography>
                  <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2, mt: 0.5 }}>
                    {day.format("DD")}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {day.format("MMM")}
                  </Typography>
                </DayHeader>
              );
            })}

            {/* Day Columns */}
            {weekDays.map((day) => {
              const dayStr = day.format("YYYY-MM-DD");
              const items = minutesByDate[dayStr] || [];
              const isToday = day.isSame(today, "day");
              const isWeekend = day.day() === 0 || day.day() === 6;

              return (
                <DayColumn
                  key={dayStr}
                  elevation={0}
                  isToday={isToday}
                  isWeekend={isWeekend}
                  hasMinutes={items.length > 0}
                >
                  {items.length === 0 ? (
                    <Box
                      sx={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: 0.2
                      }}
                    >
                      <ArticleIcon sx={{ fontSize: 24 }} />
                    </Box>
                  ) : (
                    items.map((item) => (
                      <Tooltip
                        key={item.id}
                        title={
                          <Box>
                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
                              {item.title}
                            </Typography>
                            <Typography variant="caption" display="block">
                              {dayjs.utc(item.meeting_date).format("HH:mm")}
                            </Typography>
                            {item.summary && (
                              <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                {item.summary.length > 80
                                  ? item.summary.slice(0, 80) + "..."
                                  : item.summary}
                              </Typography>
                            )}
                          </Box>
                        }
                        arrow
                        placement="top"
                      >
                        <MinuteCard elevation={0} onClick={() => navigate(`/minutes/${item.id}`)}>
                          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.5 }}>
                            <ScheduleIcon sx={{ fontSize: 12, color: "#1565c0" }} />
                            <Typography variant="caption" fontWeight={700} color="#1565c0">
                              {dayjs.utc(item.meeting_date).format("HH:mm")}
                            </Typography>
                          </Stack>
                          <Typography
                            variant="caption"
                            fontWeight={600}
                            sx={{
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                              lineHeight: 1.4,
                              color: theme.palette.text.primary
                            }}
                          >
                            {item.title}
                          </Typography>
                        </MinuteCard>
                      </Tooltip>
                    ))
                  )}
                </DayColumn>
              );
            })}
          </WeekGrid>
        </CalendarWrapper>

        {/* Legend */}
        <Paper
          elevation={0}
          sx={{
            display: "flex",
            gap: 3,
            mt: 3,
            p: 2,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`,
            flexWrap: "wrap",
            justifyContent: "center",
            backgroundColor: theme.palette.grey[50]
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 24,
                height: 16,
                borderRadius: 1,
                backgroundColor: "rgba(33,150,243,0.04)",
                border: `2px solid ${theme.palette.primary.main}`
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
                height: 16,
                borderRadius: 1,
                backgroundColor: "rgba(33,150,243,0.07)",
                border: "1px solid rgba(33,150,243,0.25)"
              }}
            />
            <Typography variant="body2" fontWeight={600}>
              Has Minutes
            </Typography>
          </Stack>
        </Paper>
      </MainCard>
    </Container>
  );
};

export default MeetingMinutesWeekly;
