import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Icon,
  InputAdornment,
  Snackbar,          // ← tambah
  TextField,
  Typography
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Breadcrumb } from "app/components";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { getEvents, createEvent, getEventDivisionsByEvent, getMinutesByEvent } from "@api";

// ─── Styled Components ────────────────────────────────────────────────────────

const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: { margin: "16px" }
}));

const EventCard = styled(Card)(({ theme }) => ({
  cursor: "pointer",
  border: "1px solid",
  borderColor: theme.palette.divider,
  borderRadius: "16px",
  transition: "all 0.25s ease",
  position: "relative",
  overflow: "visible",
  "&:hover": {
    transform: "translateY(-6px)",
    boxShadow: theme.shadows[8],
    borderColor: theme.palette.primary.main
  }
}));

const ColorStrip = styled("div")(({ color }) => ({
  height: "5px",
  borderRadius: "16px 16px 0 0",
  background: color,
  position: "absolute",
  top: 0,
  left: 0,
  right: 0
}));

const EmptyState = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "80px 20px",
  color: theme.palette.text.secondary,
  textAlign: "center"
}));

// ─── Constants ────────────────────────────────────────────────────────────────

const STRIP_COLORS = [
  "linear-gradient(90deg, #6366f1, #8b5cf6)",
  "linear-gradient(90deg, #3b82f6, #06b6d4)",
  "linear-gradient(90deg, #f59e0b, #f97316)",
  "linear-gradient(90deg, #10b981, #14b8a6)",
  "linear-gradient(90deg, #ec4899, #f43f5e)",
  "linear-gradient(90deg, #84cc16, #22c55e)"
];

const EMPTY_FORM = { name: "", description: "", event_date: "" };

const toLocalDate = (dateStr) => {
  if (!dateStr) return null;
  const normalized =
    dateStr.includes("T") || dateStr.includes(" ") ? dateStr : `${dateStr}T00:00`;
  const d = new Date(normalized);
  return isNaN(d) ? null : d;
};

const formatDate = (dateStr) => {
  const d = toLocalDate(dateStr);
  if (!d) return "-";
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

const getDaysLeft = (dateStr) => {
  const d = toLocalDate(dateStr);
  if (!d) return { label: "Tanpa tanggal", color: "default" };
  const diff = Math.ceil((d - new Date()) / 86_400_000);
  if (diff < 0) return { label: "Selesai", color: "default" };
  if (diff === 0) return { label: "Hari ini", color: "error" };
  if (diff <= 7) return { label: `${diff} hari lagi`, color: "warning" };
  return { label: `${diff} hari lagi`, color: "primary" };
};

// ─── Component ────────────────────────────────────────────────────────────────

const EventList = () => {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [newEvent, setNewEvent] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // ── Toast state ─────────────────────────────────────────────────────────────
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const showToast = (message, severity = "success") => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = (_, reason) => {
    if (reason === "clickaway") return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getEvents();
        const base = data || [];

        const enriched = await Promise.all(
          base.map(async (event) => {
            const [divisions, minutes] = await Promise.allSettled([
              getEventDivisionsByEvent(event.id),
              getMinutesByEvent(event.id)
            ]);
            return {
              ...event,
              totalDivisions:
                divisions.status === "fulfilled" ? (divisions.value?.length ?? 0) : 0,
              totalMeetings: minutes.status === "fulfilled" ? (minutes.value?.length ?? 0) : 0
            };
          })
        );

        setEvents(enriched);
      } catch (err) {
        console.error(err);
        setError("Gagal memuat data event. Pastikan server berjalan.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filtered = events.filter(
    (e) =>
      e.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpen = () => {
    setNewEvent(EMPTY_FORM);
    setErrors({});
    setOpenDialog(true);
  };

  const validate = () => {
    const e = {};
    if (!newEvent.name.trim()) e.name = "Nama event wajib diisi";
    if (!newEvent.event_date) e.event_date = "Tanggal event wajib diisi";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setSaving(true);

      const payload = {
        user_id: 1,
        name: newEvent.name.trim(),
        description: newEvent.description.trim(),
        event_date: newEvent.event_date
      };

      const created = await createEvent(payload);

      setEvents((prev) => [
        {
          id: created.id,
          name: newEvent.name,
          description: newEvent.description,
          event_date: newEvent.event_date,
          created_at: new Date().toISOString(),
          totalMeetings: 0,
          totalDivisions: 0
        },
        ...prev
      ]);

      setOpenDialog(false);
      showToast(`Event "${newEvent.name.trim()}" berhasil ditambahkan.`);  // ← tambah
    } catch (err) {
      console.error(err);
      setErrors({ submit: "Gagal menyimpan event. Coba lagi." });
      showToast("Gagal menyimpan event. Coba lagi.", "error");             // ← tambah
    } finally {
      setSaving(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <Container>
      <Box sx={{ mb: 3 }}>
        <Breadcrumb routeSegments={[{ name: "Events" }]} />
      </Box>

      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 2,
          mb: 4
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Daftar Event
          </Typography>
          <Typography color="text.secondary">
            Kelola semua event dan rapat divisi dalam satu tempat
          </Typography>
        </Box>

        <Button
          variant="contained"
          size="large"
          startIcon={<Icon>add</Icon>}
          onClick={handleOpen}
          sx={{ borderRadius: "10px", px: 3 }}
        >
          Tambah Event
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Cari event..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        size="small"
        sx={{ mb: 4, maxWidth: 400 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Icon fontSize="small">search</Icon>
            </InputAdornment>
          ),
          sx: { borderRadius: "10px" }
        }}
      />

      {/* Loading */}
      {loading ? (
        <Box display="flex" flexDirection="column" alignItems="center" py={10} gap={2}>
          <CircularProgress />
          <Typography color="text.secondary" variant="body2">Memuat event…</Typography>
        </Box>
      ) : filtered.length === 0 ? (
        <EmptyState>
          <Icon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }}>event_busy</Icon>
          <Typography variant="h6" gutterBottom>Belum ada event</Typography>
          <Typography variant="body2">Mulai dengan menambahkan event pertamamu</Typography>
        </EmptyState>
      ) : (
        <Grid container spacing={3}>
          {filtered.map((event, index) => {
            const daysLeft = getDaysLeft(event.event_date);
            return (
              <Grid item xs={12} sm={6} md={4} key={event.id}>
                <EventCard onClick={() => navigate(`/event/detail/${event.id}`)}>
                  <ColorStrip color={STRIP_COLORS[index % STRIP_COLORS.length]} />
                  <CardContent sx={{ pt: 3.5, pb: "20px !important" }}>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1.5 }}>
                      <Chip
                        label={daysLeft.label}
                        color={daysLeft.color}
                        size="small"
                        sx={{ fontWeight: 600, fontSize: "0.7rem" }}
                      />
                    </Box>

                    <Typography variant="h6" fontWeight={700} noWrap>{event.name}</Typography>
                    <Typography
                      color="text.secondary"
                      variant="body2"
                      sx={{
                        mt: 0.5,
                        mb: 2.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden"
                      }}
                    >
                      {event.description || "Tidak ada deskripsi"}
                    </Typography>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 2 }}>
                      <Icon sx={{ fontSize: 16, color: "text.secondary" }}>calendar_today</Icon>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(event.event_date)}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        gap: 2,
                        pt: 2,
                        borderTop: "1px solid",
                        borderColor: "divider"
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Icon sx={{ fontSize: 16, color: "text.disabled" }}>groups</Icon>
                        <Typography variant="caption" color="text.secondary">
                          {event.totalDivisions ?? 0} Divisi
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Icon sx={{ fontSize: 16, color: "text.disabled" }}>event_note</Icon>
                        <Typography variant="caption" color="text.secondary">
                          {event.totalMeetings ?? 0} Rapat
                        </Typography>
                      </Box>
                      <Box sx={{ flexGrow: 1 }} />
                      <Icon sx={{ fontSize: 18, color: "primary.main", opacity: 0.7 }}>
                        arrow_forward
                      </Icon>
                    </Box>
                  </CardContent>
                </EventCard>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Dialog Tambah Event */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: "16px" } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Tambah Event Baru</DialogTitle>
        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: "16px !important" }}
        >
          {errors.submit && (
            <Alert severity="error" sx={{ borderRadius: 2 }}>{errors.submit}</Alert>
          )}
          <TextField
            label="Nama Event"
            fullWidth
            value={newEvent.name}
            onChange={(e) => setNewEvent((p) => ({ ...p, name: e.target.value }))}
            error={!!errors.name}
            helperText={errors.name}
          />
          <TextField
            label="Deskripsi"
            fullWidth
            multiline
            rows={3}
            value={newEvent.description}
            onChange={(e) => setNewEvent((p) => ({ ...p, description: e.target.value }))}
          />
          <TextField
            label="Tanggal Event"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={newEvent.event_date}
            onChange={(e) => setNewEvent((p) => ({ ...p, event_date: e.target.value }))}
            error={!!errors.event_date}
            helperText={errors.event_date}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={() => setOpenDialog(false)}
            disabled={saving}
            sx={{ borderRadius: "8px" }}
          >
            Batal
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{ borderRadius: "8px", px: 3 }}
          >
            {saving ? "Menyimpan…" : "Simpan"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{ borderRadius: 2, minWidth: 280 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default EventList;