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
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getEventById,
  getEventDivisionsByEvent,
  getMinutesByEvent,
  createEventDivision,
  updateEvent
} from "@api";

// ─── Styled ───────────────────────────────────────────────────────────────────

const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: { margin: "16px" }
}));

const StatCard = ({ icon, label, value, color = "primary.main" }) => (
  <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
    <CardContent>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>
            {label}
          </Typography>
          <Typography variant="h3" fontWeight={700} sx={{ color }}>
            {value}
          </Typography>
        </Box>
        <Icon sx={{ fontSize: 36, color, opacity: 0.2 }}>{icon}</Icon>
      </Box>
    </CardContent>
  </Card>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const normalized = dateStr.includes("T") || dateStr.includes(" ") ? dateStr : `${dateStr}T00:00`;
  const d = new Date(normalized);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

const toInputDate = (dateStr) => {
  if (!dateStr) return "";
  const normalized = dateStr.includes("T") || dateStr.includes(" ") ? dateStr : `${dateStr}T00:00`;
  const d = new Date(normalized);
  return isNaN(d) ? "" : d.toISOString().slice(0, 10);
};

// ─── Component ────────────────────────────────────────────────────────────────

const EventDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [divisions, setDivisions] = useState([]);
  const [minutes, setMinutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ── Dialog Tambah Divisi ────────────────────────────────────────────────────
  const [openDialog, setOpenDialog] = useState(false);
  const [divName, setDivName] = useState("");
  const [divError, setDivError] = useState("");
  const [saving, setSaving] = useState(false);

  // ── Edit state ──────────────────────────────────────────────────────────────
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editError, setEditError] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  // ── Toast state ─────────────────────────────────────────────────────────────
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const showToast = (message, severity = "success") => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = (_, reason) => {
    if (reason === "clickaway") return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  // ── Fetch data ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        setError("");

        const [eventRes, divisionsRes, minutesRes] = await Promise.all([
          getEventById(id),
          getEventDivisionsByEvent(id),
          getMinutesByEvent(id)
        ]);

        setEvent(eventRes);
        setDivisions(divisionsRes || []);
        setMinutes(minutesRes || []);
      } catch (err) {
        console.error(err);
        setError("Gagal memuat data. Pastikan server berjalan.");
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [id]);

  // ── Add Division ────────────────────────────────────────────────────────────
  const handleOpenDialog = () => {
    setDivName("");
    setDivError("");
    setOpenDialog(true);
  };

  const handleSaveDivision = async () => {
    if (!divName.trim()) {
      setDivError("Nama divisi wajib diisi");
      return;
    }
    try {
      setSaving(true);
      const created = await createEventDivision({ event_id: Number(id), name: divName.trim() });
      setDivisions((prev) => [
        ...prev,
        { id: created.id, name: divName.trim(), event_id: Number(id) }
      ]);
      setOpenDialog(false);
      showToast(`Divisi "${divName.trim()}" berhasil ditambahkan.`);
    } catch (err) {
      console.error(err);
      setDivError("Gagal menyimpan divisi. Coba lagi.");
      showToast("Gagal menyimpan divisi. Coba lagi.", "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Edit Handlers ───────────────────────────────────────────────────────────
  const handleEditStart = () => {
    setEditName(event?.name || "");
    setEditDescription(event?.description || "");
    setEditDate(toInputDate(event?.event_date));
    setEditError("");
    setIsEditing(true);
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditError("");
  };

  const handleEditSave = async () => {
    const trimmedName = editName.trim();
    const trimmedDesc = editDescription.trim();

    if (!trimmedName) {
      setEditError("Nama event tidak boleh kosong.");
      return;
    }

    const unchanged =
      trimmedName === event?.name &&
      trimmedDesc === (event?.description || "") &&
      editDate === toInputDate(event?.event_date);

    if (unchanged) {
      setIsEditing(false);
      return;
    }

    try {
      setEditSaving(true);
      setEditError("");
      await updateEvent(id, {
        name: trimmedName,
        description: trimmedDesc,
        event_date: editDate || null
      });
      setEvent((prev) => ({
        ...prev,
        name: trimmedName,
        description: trimmedDesc,
        event_date: editDate || null
      }));
      setIsEditing(false);
      showToast("Event berhasil diperbarui.");
    } catch (err) {
      console.error(err);
      setEditError("Gagal menyimpan. Coba lagi.");
      showToast("Gagal menyimpan perubahan. Coba lagi.", "error");
    } finally {
      setEditSaving(false);
    }
  };

  // ── Loading / Error ──────────────────────────────────────────────────────────

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" mt={10} gap={2}>
        <CircularProgress />
        <Typography color="text.secondary" variant="body2">
          Memuat detail event…
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <Container>
      <Box sx={{ mb: 3 }}>
        <Breadcrumb
          routeSegments={[{ name: "Events", path: "/events" }, { name: event?.name || "Detail" }]}
        />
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
        <Box flex={1} minWidth={0}>
          {isEditing ? (
            /* ── Mode Edit ── */
            <Box display="flex" flexDirection="column" gap={1.5} maxWidth={480}>
              <TextField
                autoFocus
                size="small"
                label="Nama Event"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                error={!!editError}
                helperText={editError}
                disabled={editSaving}
                fullWidth
                InputProps={{
                  sx: { fontWeight: 700, fontSize: "1.25rem" },
                  endAdornment: editSaving ? (
                    <InputAdornment position="end">
                      <CircularProgress size={16} />
                    </InputAdornment>
                  ) : null
                }}
              />
              <TextField
                size="small"
                label="Deskripsi"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                disabled={editSaving}
                fullWidth
                multiline
                minRows={2}
                placeholder="Tambahkan deskripsi event…"
              />
              <TextField
                type="date"
                size="small"
                label="Tanggal Event"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                disabled={editSaving}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <Box display="flex" gap={1} mt={0.5}>
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleEditSave}
                  disabled={editSaving}
                  sx={{ borderRadius: "8px" }}
                >
                  {editSaving ? "Menyimpan…" : "Simpan"}
                </Button>
                <Button
                  size="small"
                  onClick={handleEditCancel}
                  disabled={editSaving}
                  sx={{ borderRadius: "8px" }}
                >
                  Batal
                </Button>
              </Box>
            </Box>
          ) : (
            /* ── Mode Tampil ── */
            <Box>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="h4" fontWeight={700}>
                  {event?.name}
                </Typography>
                <Tooltip title="Edit nama, deskripsi & tanggal">
                  <IconButton size="small" onClick={handleEditStart}>
                    <Icon sx={{ fontSize: 20 }}>edit</Icon>
                  </IconButton>
                </Tooltip>
              </Box>
              <Typography color="text.secondary" mt={0.5}>
                {event?.description || "Tidak ada deskripsi"}
              </Typography>
              {event?.event_date && (
                <Box display="flex" alignItems="center" gap={0.75} mt={1}>
                  <Icon sx={{ fontSize: 15, color: "text.disabled" }}>calendar_today</Icon>
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(event.event_date)}
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Box>

        <Box display="flex" gap={1.5} flexWrap="wrap">
          <Button
            variant="outlined"
            startIcon={<Icon>add</Icon>}
            onClick={handleOpenDialog}
            sx={{ borderRadius: "10px" }}
          >
            Tambah Divisi
          </Button>
          <Button
            variant="contained"
            startIcon={<Icon>add</Icon>}
            onClick={() => navigate(`/events/${id}/minutes/create`)}
            sx={{ borderRadius: "10px" }}
          >
            Tambah Notulen
          </Button>
        </Box>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <StatCard
            icon="event_note"
            label="Total Notulen"
            value={minutes.length}
            color="#6366f1"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard icon="groups" label="Total Divisi" value={divisions.length} color="#10b981" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            icon="today"
            label="Tanggal Event"
            value={event?.event_date ? formatDate(event.event_date) : "-"}
            color="#f59e0b"
          />
        </Grid>
      </Grid>

      {/* Tabel Notulen */}
      <MainCard title="Daftar Notulen">
        {minutes.length === 0 ? (
          <Box textAlign="center" py={4}>
            <Icon sx={{ fontSize: 48, color: "text.disabled" }}>description</Icon>
            <Typography color="text.secondary" mt={1}>
              Belum ada notulen untuk event ini
            </Typography>
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "action.hover" }}>
                  <TableCell width={50} sx={{ fontWeight: 700 }}>
                    No
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Judul Notulen</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Tanggal Rapat</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>
                    Aksi
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {minutes.map((m, i) => (
                  <TableRow key={m.id} hover>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {m.title}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={formatDate(m.meeting_date)}
                        size="small"
                        icon={<Icon sx={{ fontSize: "14px !important" }}>calendar_today</Icon>}
                        sx={{ fontSize: "0.72rem" }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        sx={{ borderRadius: "8px" }}
                        onClick={() => navigate(`/minutes/${m.id}`)}
                      >
                        Lihat
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </MainCard>

      {/* Divisi */}
      <Box sx={{ mt: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight={700}>
            Divisi Event
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {divisions.length} divisi
          </Typography>
        </Box>

        {divisions.length === 0 ? (
          <Box
            textAlign="center"
            py={6}
            sx={{ border: "1px dashed", borderColor: "divider", borderRadius: 3 }}
          >
            <Icon sx={{ fontSize: 48, color: "text.disabled" }}>groups</Icon>
            <Typography color="text.secondary" mt={1}>
              Belum ada divisi
            </Typography>
            <Button
              variant="outlined"
              startIcon={<Icon>add</Icon>}
              sx={{ mt: 2, borderRadius: "10px" }}
              onClick={handleOpenDialog}
            >
              Tambah Divisi Pertama
            </Button>
          </Box>
        ) : (
          <Grid container spacing={2.5}>
            {divisions.map((division) => (
              <Grid item xs={12} sm={6} md={3} key={division.id}>
                <Card
                  elevation={0}
                  sx={{
                    cursor: "pointer",
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                    transition: "all 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                      borderColor: "primary.main"
                    }
                  }}
                  onClick={() => navigate(`/events/${id}/divisions/${division.id}`)}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                      <Icon sx={{ color: "primary.main", mb: 1 }}>folder</Icon>
                      <Icon sx={{ fontSize: 16, color: "text.disabled" }}>arrow_forward_ios</Icon>
                    </Box>
                    <Typography variant="h6" fontWeight={700} noWrap>
                      {division.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Klik untuk lihat detail
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Dialog Tambah Divisi */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: "16px" } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Tambah Divisi</DialogTitle>

        <DialogContent sx={{ pt: "12px !important" }}>
          <TextField
            label="Nama Divisi"
            fullWidth
            autoFocus
            value={divName}
            onChange={(e) => {
              setDivName(e.target.value);
              if (divError) setDivError("");
            }}
            error={!!divError}
            helperText={divError}
            placeholder="cth: Humas, Acara, Konsumsi…"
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
            onClick={handleSaveDivision}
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

export default EventDetail;
