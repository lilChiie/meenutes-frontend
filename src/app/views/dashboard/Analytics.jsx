import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid2,
  IconButton,
  Typography
} from "@mui/material";
import {
  AccountTree as DivisionIcon,
  ArrowForwardIos as ArrowIcon,
  Business as BusinessIcon,
  CalendarToday as CalendarIcon,
  Description as DescriptionIcon,
  Event as EventIcon,
  Group as GroupIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon
} from "@mui/icons-material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { Breadcrumb } from "app/components";
import { getDashboardMonthlyActivity, getDashboardSummary, getEvents, getMinutes } from "@api";

// ─── Constants ───────────────────────────────────────────────────────────────

const COLOR = {
  primary: "#6366f1",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  info: "#3b82f6",
  purple: "#8b5cf6",
  muted: "#94a3b8"
};

const PIE_COLORS = [COLOR.primary, COLOR.success, COLOR.warning, COLOR.danger];

// ─── Sub-components ──────────────────────────────────────────────────────────

const StatCard = ({ icon, label, value, color }) => (
  <Card
    elevation={0}
    sx={{
      borderRadius: 3,
      border: "1px solid",
      borderColor: "divider",
      height: "100%",
      position: "relative",
      overflow: "hidden",
      transition: "transform 0.2s, box-shadow 0.2s",
      "&:hover": {
        transform: "translateY(-2px)",
        boxShadow: "0 8px 24px rgba(0,0,0,0.08)"
      }
    }}
  >
    {/* Accent bar */}
    <Box
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        background: color,
        borderRadius: "12px 12px 0 0"
      }}
    />

    <CardContent sx={{ pt: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="body2" color="text.secondary" fontWeight={500} mb={0.5}>
            {label}
          </Typography>
          <Typography variant="h3" fontWeight={700} sx={{ color }}>
            {value}
          </Typography>
        </Box>

        <Avatar sx={{ bgcolor: `${color}18`, width: 48, height: 48 }}>
          {React.cloneElement(icon, { sx: { color, fontSize: 22 } })}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

const SectionCard = ({ title, children, action }) => (
  <Card
    elevation={0}
    sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider", height: "100%" }}
  >
    <CardContent>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>
        {action}
      </Box>
      {children}
    </CardContent>
  </Card>
);

const ListItem = ({ primary, secondary, chip, chipColor }) => (
  <>
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      py={1.2}
      sx={{
        cursor: "default",
        transition: "background 0.15s",
        "&:hover": { bgcolor: "action.hover", borderRadius: 1, px: 0.5 }
      }}
    >
      <Box flex={1} minWidth={0}>
        <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: "90%" }}>
          {primary}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {secondary}
        </Typography>
      </Box>

      {chip && (
        <Chip
          label={chip}
          size="small"
          sx={{
            bgcolor: `${chipColor}18`,
            color: chipColor,
            fontWeight: 600,
            fontSize: 11,
            height: 22
          }}
        />
      )}
    </Box>
    <Divider />
  </>
);

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box
      sx={{
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        p: 1.5,
        boxShadow: "0 4px 16px rgba(0,0,0,0.1)"
      }}
    >
      <Typography variant="caption" fontWeight={700} mb={0.5} display="block">
        {label}
      </Typography>
      {payload.map((p, i) => (
        <Typography key={i} variant="caption" display="block" sx={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </Typography>
      ))}
    </Box>
  );
};

// ─── Stat card definitions ────────────────────────────────────────────────────

const buildStatCards = (summary) => [
  {
    icon: <EventIcon />,
    label: "Total Event",
    value: summary.total_events ?? 0,
    color: COLOR.primary
  },
  {
    icon: <BusinessIcon />,
    label: "Event Division",
    value: summary.total_event_divisions ?? 0,
    color: COLOR.success
  },
  {
    icon: <DivisionIcon />,
    label: "Internal Division",
    value: summary.total_internal_divisions ?? 0,
    color: COLOR.warning
  },
  {
    icon: <DescriptionIcon />,
    label: "Total Notulen",
    value: summary.total_minutes ?? 0,
    color: COLOR.danger
  },
  {
    icon: <CalendarIcon />,
    label: "Hari Ini",
    value: summary.daily_minutes ?? 0,
    color: COLOR.info
  },
  {
    icon: <GroupIcon />,
    label: "Minggu Ini",
    value: summary.weekly_minutes ?? 0,
    color: COLOR.success
  },
  {
    icon: <TrendingUpIcon />,
    label: "Bulan Ini",
    value: summary.monthly_minutes ?? 0,
    color: COLOR.purple
  }
];

// ─── Main Dashboard ───────────────────────────────────────────────────────────

const Dashboard = () => {
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [summary, setSummary] = useState({});
  const [monthlyData, setMonthlyData] = useState([]);
  const [events, setEvents] = useState([]);
  const [minutes, setMinutes] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setError("");

        const [summaryRes, monthlyRes, eventsRes, minutesRes] = await Promise.all([
          getDashboardSummary(),
          getDashboardMonthlyActivity(),
          getEvents(),
          getMinutes()
        ]);

        setSummary(summaryRes || {});
        setMonthlyData(monthlyRes || []);
        setEvents(eventsRes || []);
        setMinutes(minutesRes || []);
      } catch (err) {
        console.error(err);
        setError("Gagal memuat dashboard.");
      } finally {
      }
    };

    loadData();
  }, [refreshKey]);

  const divisionPieData = [
    { name: "Event Division", value: summary.total_event_divisions ?? 0 },
    { name: "Internal Division", value: summary.total_internal_divisions ?? 0 }
  ];

  return (
    <Box m="30px">
      {/* Header */}
      <Box
        mb={3}
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
        flexWrap="wrap"
        gap={1}
      >
        <Box>
          <Breadcrumb routeSegments={[{ name: "Dashboard" }]} />
          <Typography variant="h5" fontWeight={800} mt={1}>
            Selamat datang 👋
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Ringkasan aktivitas dan data terkini organisasi Anda.
          </Typography>
        </Box>

        <IconButton
          onClick={() => setRefreshKey((k) => k + 1)}
          title="Refresh data"
          sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
        >
          <RefreshIcon fontSize="small" />
        </IconButton>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Stat Cards */}
      <Grid2 container spacing={2.5} mb={3}>
        {buildStatCards(summary).map((card, i) => (
          <Grid2 size={{ xs: 12, sm: 6, md: 3 }} key={i}>
            <StatCard {...card} />
          </Grid2>
        ))}
      </Grid2>

      {/* Charts */}
      <Grid2 container spacing={2.5} mb={3}>
        {/* Bar chart — Monthly Activity */}
        <Grid2 size={{ xs: 12, md: 8 }}>
          <SectionCard
            title="Aktivitas Bulanan"
            action={
              <Chip
                label="6 Bulan Terakhir"
                size="small"
                sx={{ bgcolor: `${COLOR.primary}15`, color: COLOR.primary, fontWeight: 600 }}
              />
            }
          >
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthlyData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="month_name"
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  dataKey="total_minutes"
                  name="Notulen"
                  fill={COLOR.success}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>

            {/* Legend */}
            <Box display="flex" gap={2} mt={1}>
              {[["Notulen", COLOR.success]].map(([label, color]) => (
                <Box key={label} display="flex" alignItems="center" gap={0.75}>
                  <Box sx={{ width: 10, height: 10, borderRadius: 1, bgcolor: color }} />
                  <Typography variant="caption" color="text.secondary">
                    {label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </SectionCard>
        </Grid2>

        {/* Pie chart — Division Composition */}
        <Grid2 size={{ xs: 12, md: 4 }}>
          <SectionCard title="Komposisi Divisi">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={divisionPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {divisionPieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <Box display="flex" flexDirection="column" gap={1} mt={0.5}>
              {divisionPieData.map((d, i) => (
                <Box key={i} display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: PIE_COLORS[i] }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {d.name}
                    </Typography>
                  </Box>
                  <Typography variant="caption" fontWeight={700}>
                    {d.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </SectionCard>
        </Grid2>
      </Grid2>

      {/* Recent Lists */}
      <Grid2 container spacing={2.5} mb={3}>
        {/* Recent Events */}
        <Grid2 size={{ xs: 12, md: 6 }}>
          <SectionCard
            title="Event Terbaru"
            action={
              <Button
                size="small"
                endIcon={<ArrowIcon sx={{ fontSize: 12 }} />}
                sx={{ textTransform: "none", fontWeight: 600 }}
              >
                Lihat Semua
              </Button>
            }
          >
            {events.length === 0 ? (
              <Box textAlign="center" py={3}>
                <EventIcon sx={{ fontSize: 40, color: "text.disabled" }} />
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Belum ada event
                </Typography>
              </Box>
            ) : (
              events
                .slice(0, 5)
                .map((event) => (
                  <ListItem
                    key={event.id}
                    primary={event.name}
                    secondary={event.description || "Tidak ada deskripsi"}
                    chip="Aktif"
                    chipColor={COLOR.success}
                  />
                ))
            )}
          </SectionCard>
        </Grid2>

        {/* Recent Minutes */}
        <Grid2 size={{ xs: 12, md: 6 }}>
          <SectionCard
            title="Notulen Terbaru"
            action={
              <Button
                size="small"
                endIcon={<ArrowIcon sx={{ fontSize: 12 }} />}
                sx={{ textTransform: "none", fontWeight: 600 }}
              >
                Lihat Semua
              </Button>
            }
          >
            {minutes.length === 0 ? (
              <Box textAlign="center" py={3}>
                <DescriptionIcon sx={{ fontSize: 40, color: "text.disabled" }} />
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Belum ada notulen
                </Typography>
              </Box>
            ) : (
              minutes
                .slice(0, 5)
                .map((m) => (
                  <ListItem
                    key={m.id}
                    primary={m.title}
                    secondary={m.meeting_date || "Tanggal tidak tersedia"}
                    chip="Rapat"
                    chipColor={COLOR.info}
                  />
                ))
            )}
          </SectionCard>
        </Grid2>
      </Grid2>
    </Box>
  );
};

export default Dashboard;
