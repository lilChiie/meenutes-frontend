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
  Paper,
  Snackbar, // ← tambah
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getInternalDivisions, createInternalDivision, getMinutesByInternal } from "@api";

// ─── Styled ───────────────────────────────────────────────────────────────────

const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: { margin: "16px" }
}));

const DivisionCard = styled(Card)(({ theme }) => ({
  cursor: "pointer",
  border: "1px solid",
  borderColor: theme.palette.divider,
  borderRadius: "16px",
  transition: "all 0.25s ease",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: theme.shadows[6],
    borderColor: theme.palette.primary.main
  }
}));

// ─── Constants ────────────────────────────────────────────────────────────────

const DIVISION_COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6"
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const normalized = dateStr.includes("T") || dateStr.includes(" ") ? dateStr : `${dateStr}T00:00`;
  const d = new Date(normalized);
  return isNaN(d)
    ? dateStr
    : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

// ─── Component ────────────────────────────────────────────────────────────────

const Internal = () => {
  const navigate = useNavigate();

  const [divisions, setDivisions] = useState([]);
  const [minutes, setMinutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Dialog add division
  const [openDialog, setOpenDialog] = useState(false);
  const [divName, setDivName] = useState("");
  const [divError, setDivError] = useState("");
  const [saving, setSaving] = useState(false);

  // ── Toast state ─────────────────────────────────────────────────────────────
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const showToast = (message, severity = "success") => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = (_, reason) => {
    if (reason === "clickaway") return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  // ── Fetch ────────────────────────────────────────────────────────────────────

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        setError("");

        const [divisionsRes, minutesRes] = await Promise.all([
          getInternalDivisions(),
          getMinutesByInternal()
        ]);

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
  }, []);

  // ── Add Division ─────────────────────────────────────────────────────────────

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
      const created = await createInternalDivision({
        user_id: 1,
        name: divName.trim()
      });
      setDivisions((prev) => [...prev, { id: created.id, name: divName.trim() }]);
      setOpenDialog(false);
      showToast(`Divisi "${divName.trim()}" berhasil ditambahkan.`); // ← tambah
    } catch (err) {
      console.error(err);
      setDivError("Gagal menyimpan divisi. Coba lagi.");
      showToast("Gagal menyimpan divisi. Coba lagi.", "error"); // ← tambah
    } finally {
      setSaving(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" mt={10} gap={2}>
        <CircularProgress />
        <Typography color="text.secondary" variant="body2">
          Memuat data internal…
        </Typography>
      </Box>
    );
  }

  return (
    <Container>
      <Box sx={{ mb: 3 }}>
        <Breadcrumb routeSegments={[{ name: "Internal" }]} />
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
          <Typography variant="h4" fontWeight={700}>
            Rapat Internal
          </Typography>
          <Typography color="text.secondary" mt={0.5}>
            Kelola notulen dan divisi untuk rapat internal himpunan
          </Typography>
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
            onClick={() => navigate("/internal/minutes/create")}
            sx={{ borderRadius: "10px" }}
          >
            Tambah Notulen
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Total Notulen Internal
                  </Typography>
                  <Typography variant="h3" fontWeight={700} sx={{ color: "#6366f1" }}>
                    {minutes.length}
                  </Typography>
                </Box>
                <Icon sx={{ fontSize: 40, color: "#6366f1", opacity: 0.15 }}>description</Icon>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Total Divisi Internal
                  </Typography>
                  <Typography variant="h3" fontWeight={700} sx={{ color: "#10b981" }}>
                    {divisions.length}
                  </Typography>
                </Box>
                <Icon sx={{ fontSize: 40, color: "#10b981", opacity: 0.15 }}>groups</Icon>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabel Notulen Internal */}
      <MainCard title="Notulen Internal">
        {minutes.length === 0 ? (
          <Box textAlign="center" py={5}>
            <Icon sx={{ fontSize: 48, color: "text.disabled" }}>description</Icon>
            <Typography color="text.secondary" mt={1}>
              Belum ada notulen internal
            </Typography>
            <Button
              variant="outlined"
              startIcon={<Icon>add</Icon>}
              sx={{ mt: 2, borderRadius: "10px" }}
              onClick={() => navigate("/internal/minutes/create")}
            >
              Tambah Notulen Pertama
            </Button>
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

      {/* Divisi Internal */}
      <Box sx={{ mt: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight={700}>
            Divisi Internal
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
              Belum ada divisi internal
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
            {divisions.map((division, index) => {
              const color = DIVISION_COLORS[index % DIVISION_COLORS.length];
              return (
                <Grid item xs={12} sm={6} md={3} key={division.id}>
                  <DivisionCard
                    elevation={0}
                    onClick={() => navigate(`/internal/divisions/${division.id}`)}
                  >
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Icon sx={{ color, mb: 1 }}>folder</Icon>
                        <Icon sx={{ fontSize: 16, color: "text.disabled" }}>arrow_forward_ios</Icon>
                      </Box>
                      <Typography variant="h6" fontWeight={700} noWrap>
                        {division.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Klik untuk lihat notulen
                      </Typography>
                    </CardContent>
                  </DivisionCard>
                </Grid>
              );
            })}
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
        <DialogTitle sx={{ fontWeight: 700 }}>Tambah Divisi Internal</DialogTitle>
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
            placeholder="cth: Sekretaris, Bendahara, Humas…"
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

export default Internal;
