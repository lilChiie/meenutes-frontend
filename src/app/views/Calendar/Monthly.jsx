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
  Article as ArticleIcon,
  CalendarMonth as CalendarMonthIcon
} from "@mui/icons-material";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import localeData from "dayjs/plugin/localeData";
import { useNavigate } from "react-router-dom";
import { getMeetingMinutesMonthly } from "@api";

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

const CalendarWrapper = styled(Box)(({ theme }) => ({
  overflowX: "auto",
  overflowY: "hidden",
  marginBottom: theme.spacing(2),
  "&::-webkit-scrollbar": { height: "8px" },
  "&::-webkit-scrollbar-track": {
    backgroundColor: theme.palette.grey[100],
    borderRadius: "4px"
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: theme.palette.grey[400],
    borderRadius: "4px",
    "&:hover": { backgroundColor: theme.palette.grey[500] }
  }
}));

const CalendarGridWrapper = styled(Box)({
  "@keyframes monthFadeIn": {
    from: { opacity: 0.4, transform: "translateY(6px)" },
    to: { opacity: 1, transform: "translateY(0)" }
  },
  animation: "monthFadeIn 0.2s ease-out"
});

const CalendarGrid = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(7, 1fr)",
  gap: 0,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(2),
  overflow: "hidden",
  backgroundColor: theme.palette.background.paper,
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  minWidth: "900px",
  [theme.breakpoints.down("md")]: { minWidth: "1000px" }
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

const CalendarDay = styled(Paper, {
  shouldForwardProp: (prop) =>
    !["isWeekend", "isToday", "hasMinutes", "isCurrentMonth"].includes(prop)
})(({ theme, isWeekend, isToday, hasMinutes, isCurrentMonth }) => ({
  minHeight: "120px",
  maxHeight: "120px",
  padding: theme.spacing(1.5),
  cursor: hasMinutes ? "pointer" : "default",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  position: "relative",
  backgroundColor: !isCurrentMonth
    ? theme.palette.grey[50]
    : isWeekend
      ? theme.palette.grey[25]
      : theme.palette.background.paper,
  borderRight: `1px solid ${theme.palette.divider}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
  "&:nth-of-type(7n)": { borderRight: "none" },
  "&:hover": {
    backgroundColor: !isCurrentMonth
      ? theme.palette.grey[100]
      : hasMinutes
        ? theme.palette.action.hover
        : theme.palette.background.paper,
    transform: hasMinutes ? "translateY(-2px)" : "none",
    boxShadow: hasMinutes ? "0 4px 12px rgba(0,0,0,0.1)" : "none",
    zIndex: hasMinutes ? 1 : 0
  },
  opacity: !isCurrentMonth ? 0.5 : 1,
  overflow: "hidden",
  display: "flex",
  flexDirection: "column"
}));

const DayNumber = styled(Typography, {
  shouldForwardProp: (prop) => !["isToday", "isCurrentMonth"].includes(prop)
})(({ theme, isToday, isCurrentMonth }) => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "32px",
  height: "32px",
  minWidth: "32px",
  fontWeight: isToday ? 700 : 600,
  fontSize: "0.875rem",
  borderRadius: "50%",
  backgroundColor: isToday ? theme.palette.primary.main : "transparent",
  color: isToday
    ? "#ffffff"
    : !isCurrentMonth
      ? theme.palette.text.disabled
      : theme.palette.text.primary,
  transition: "all 0.2s",
  boxShadow: isToday ? "0 2px 8px rgba(0,0,0,0.2)" : "none",
  flexShrink: 0
}));

const MinutesBadge = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: "4px",
  padding: "3px 8px",
  marginBottom: "4px",
  borderRadius: "8px",
  fontSize: "0.7rem",
  fontWeight: 600,
  cursor: "pointer",
  transition: "all 0.2s",
  backgroundColor: "rgba(33, 150, 243, 0.12)",
  color: "#1565c0",
  border: "1px solid rgba(33, 150, 243, 0.30)",
  "&:hover": {
    backgroundColor: "rgba(33, 150, 243, 0.28)",
    transform: "translateX(2px)",
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
  },
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  minWidth: 0,
  flex: "0 1 auto"
}));

const ControlButton = styled(IconButton)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(1),
  "&:hover": { backgroundColor: theme.palette.action.hover }
}));

// === Main Component ===
const MeetingMinutesMonthly = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const today = dayjs.utc();
  const [currentDate, setCurrentDate] = useState(today);
  const [selectedYear, setSelectedYear] = useState(today.year());
  const [selectedMonth, setSelectedMonth] = useState(today.month() + 1); // 1-based for API
  const [minutesData, setMinutesData] = useState([]);

  const [isError, setIsError] = useState(false);
  const [error, setError] = useState(null);

  const fetchMinutes = async (year, month) => {
    try {
      setIsError(false);

      const res = await getMeetingMinutesMonthly(year, month);

      let data = [];
      if (Array.isArray(res)) {
        data = res;
      } else if (res && Array.isArray(res.data)) {
        data = res.data;
      }

      setMinutesData(data);
    } catch (err) {
      console.error("Error fetching meeting minutes:", err);
      setIsError(true);
      setError(err);
    } finally {
    }
  };

  useEffect(() => {
    fetchMinutes(selectedYear, selectedMonth);
  }, [selectedYear, selectedMonth]);

  // Build calendar days grid
  const calendarDays = useMemo(() => {
    // selectedMonth is 1-based; dayjs month() is 0-based
    const startOfMonth = dayjs
      .utc()
      .year(selectedYear)
      .month(selectedMonth - 1)
      .startOf("month");
    const endOfMonth = startOfMonth.endOf("month");
    const startOfCalendar = startOfMonth.startOf("week");
    const endOfCalendar = endOfMonth.endOf("week");

    const days = [];
    let cur = startOfCalendar;
    while (cur.isBefore(endOfCalendar) || cur.isSame(endOfCalendar, "day")) {
      days.push(cur);
      cur = cur.add(1, "day");
    }
    return days;
  }, [selectedYear, selectedMonth]);

  // Group minutes by date
  const minutesByDate = useMemo(() => {
    if (!minutesData.length) return {};
    return minutesData.reduce((acc, item) => {
      if (!item.meeting_date) return acc;
      // Python isoformat() can return "2025-06-01T00:00:00" or "2025-06-01"
      const parsed = dayjs.utc(item.meeting_date);
      if (!parsed.isValid()) return acc;
      const dateKey = parsed.format("YYYY-MM-DD");
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(item);
      return acc;
    }, {});
  }, [minutesData]);

  const handlePreviousMonth = () => {
    const newDate = currentDate.subtract(1, "month");
    setCurrentDate(newDate);
    setSelectedYear(newDate.year());
    setSelectedMonth(newDate.month() + 1);
  };

  const handleNextMonth = () => {
    const newDate = currentDate.add(1, "month");
    setCurrentDate(newDate);
    setSelectedYear(newDate.year());
    setSelectedMonth(newDate.month() + 1);
  };

  const handleToday = () => {
    const now = dayjs.utc();
    setCurrentDate(now);
    setSelectedYear(now.year());
    setSelectedMonth(now.month() + 1);
  };

  const handleMonthChange = (e) => {
    const month = e.target.value; // 1-based
    setSelectedMonth(month);
    setCurrentDate(currentDate.month(month - 1));
  };

  const handleYearChange = (e) => {
    const year = e.target.value;
    setSelectedYear(year);
    setCurrentDate(currentDate.year(year));
  };

  const handleMinutesClick = (id, e) => {
    e.stopPropagation();
    navigate(`/minutes/${id}`);
  };

  const handleDayClick = (day) => {
    const dateString = day.format("YYYY-MM-DD");
    const items = minutesByDate[dateString];
    if (items?.length > 0) {
      navigate(`/minutes/${items[0].id}`);
    }
  };

  const monthOptions = dayjs.months().map((month, index) => ({
    value: index + 1, // 1-based
    label: month
  }));

  const yearOptions = Array.from({ length: 11 }, (_, i) => {
    const year = today.year() - 5 + i;
    return { value: year, label: year.toString() };
  });

  if (isError) {
    return (
      <Container>
        <Alert severity="error">
          Error loading meeting minutes: {error?.message || "Failed to load data"}
        </Alert>
      </Container>
    );
  }

  const calendarKey = `${selectedYear}-${selectedMonth}`;

  return (
    <Container>
      <Box sx={{ mb: 3 }}>
        <Breadcrumb
          routeSegments={[
            { name: "Meeting Minutes", path: "/meeting-minutes" },
            { name: "Monthly Calendar" }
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
              Meeting Minutes Calendar
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.95 }}>
              {dayjs()
                .month(selectedMonth - 1)
                .format("MMMM YYYY")}
            </Typography>
          </Box>
         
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
          <Stack direction="row" spacing={2} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Month</InputLabel>
              <Select value={selectedMonth} label="Month" onChange={handleMonthChange}>
                {monthOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 100 }}>
              <InputLabel>Year</InputLabel>
              <Select value={selectedYear} label="Year" onChange={handleYearChange}>
                {yearOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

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
        <CalendarWrapper>
          <CalendarGridWrapper key={calendarKey}>
            <CalendarGrid>
              {/* Day Headers */}
              {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(
                (day) => (
                  <DayHeader key={day}>{isMobile ? day.slice(0, 3) : day}</DayHeader>
                )
              )}

              {/* Calendar Days */}
              {calendarDays.map((day) => {
                const dayString = day.format("YYYY-MM-DD");
                const dayMinutes = minutesByDate[dayString] || [];
                const isCurrentMonth = day.month() === selectedMonth - 1;
                const isToday = day.isSame(today, "day");
                const isWeekend = day.day() === 0 || day.day() === 6;
                const hasMinutes = dayMinutes.length > 0;

                return (
                  <CalendarDay
                    key={dayString}
                    isWeekend={isWeekend}
                    isToday={isToday}
                    hasMinutes={hasMinutes}
                    isCurrentMonth={isCurrentMonth}
                    onClick={() => handleDayClick(day)}
                    elevation={0}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", mb: 0.5 }}>
                      <DayNumber isToday={isToday} isCurrentMonth={isCurrentMonth}>
                        {day.date()}
                      </DayNumber>
                    </Box>

                    <Box sx={{ maxHeight: "85px", overflow: "hidden", flex: 1 }}>
                      {dayMinutes.slice(0, 3).map((item) => (
                        <Tooltip
                          key={item.id}
                          title={
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                                {item.title}
                              </Typography>
                              {item.summary && (
                                <Typography variant="caption" display="block">
                                  {item.summary.length > 100
                                    ? item.summary.slice(0, 100) + "..."
                                    : item.summary}
                                </Typography>
                              )}
                            </Box>
                          }
                          arrow
                          placement="right"
                        >
                          <MinutesBadge onClick={(e) => handleMinutesClick(item.id, e)}>
                            <ArticleIcon sx={{ fontSize: 12, flexShrink: 0 }} />
                            <span
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                minWidth: 0
                              }}
                            >
                              {item.title}
                            </span>
                          </MinutesBadge>
                        </Tooltip>
                      ))}

                      {dayMinutes.length > 3 && (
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
                          +{dayMinutes.length - 3} more
                        </Typography>
                      )}
                    </Box>
                  </CalendarDay>
                );
              })}
            </CalendarGrid>
          </CalendarGridWrapper>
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
                borderRadius: 1,
                backgroundColor: "rgba(33, 150, 243, 0.12)",
                border: "2px solid rgba(33, 150, 243, 0.30)"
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

export default MeetingMinutesMonthly;
