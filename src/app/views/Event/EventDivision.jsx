import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Icon,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TextField,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
  getEventDivisionById,
  getMinutesByEventDivision,
  updateEventDivision
} from "@api";

// ─── Styled ───────────────────────────────────────────────────────────────────

const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: { margin: "16px" }
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const normalized = dateStr.includes("T") || dateStr.includes(" ") ? dateStr : `${dateStr}T00:00`;
  const d = new Date(normalized);
  return isNaN(d)
    ? dateStr
    : d.toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
};

// ─── Component ────────────────────────────────────────────────────────────────

const EventDivision = () => {
  const navigate = useNavigate();
  const { eventId, divisionId } = useParams();

  const [event, setEvent] = useState(null);
  const [division, setDivision] = useState(null);
  const [minutes, setMinutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ── Edit state ──────────────────────────────────────────────────────────────
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState("");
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

  // ── Fetch data ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        setError("");

        const [eventRes, divisionRes, minutesRes] = await Promise.all([
          getEventById(eventId),
          getEventDivisionById(divisionId),
          getMinutesByEventDivision(divisionId)
        ]);

        setEvent(eventRes);
        setDivision(divisionRes);
        setMinutes(minutesRes || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load data. Make sure the server is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [eventId, divisionId]);

  // ── Edit Handlers ───────────────────────────────────────────────────────────
  const handleEditStart = () => {
    setEditName(division?.name || "");
    setEditError("");
    setIsEditing(true);
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditError("");
  };

  const handleEditSave = async () => {
    const trimmed = editName.trim();

    if (!trimmed) {
      setEditError("Division name cannot be empty.");
      return;
    }

    if (trimmed === division?.name) {
      setIsEditing(false);
      return;
    }

    try {
      setSaving(true);
      setEditError("");
      await updateEventDivision(divisionId, { name: trimmed });
      setDivision((prev) => ({ ...prev, name: trimmed }));
      setIsEditing(false);
      showToast(`Division name successfully changed to "${trimmed}"`);
    } catch (err) {
      console.error(err);
      setEditError("Failed to save. Try again.");
      showToast("Failed to save changes. Try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleEditSave();
    if (e.key === "Escape") handleEditCancel();
  };

  // ── Loading / Error ──────────────────────────────────────────────────────────

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" mt={10} gap={2}>
        <CircularProgress />
        <Typography color="text.secondary" variant="body2">
          Loading division data...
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
      <Breadcrumb
        routeSegments={[
          { name: "Events", path: "/events" },
          { name: event?.name, path: `/events/${eventId}` },
          { name: division?.name }
        ]}
      />

      {/* Header */}
      <Box
        sx={{
          mt: 3,
          mb: 4,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 2
        }}
      >
        <Box>
          {isEditing ? (
            <Box display="flex" alignItems="flex-start" gap={1}>
              <TextField
                autoFocus
                size="small"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={handleKeyDown}
                error={!!editError}
                helperText={editError}
                disabled={saving}
                sx={{ minWidth: 240 }}
                InputProps={{
                  sx: { fontWeight: 700, fontSize: "1.5rem" },
                  endAdornment: saving ? (
                    <InputAdornment position="end">
                      <CircularProgress size={16} />
                    </InputAdornment>
                  ) : null
                }}
              />
              <Tooltip title="Save (Enter)">
                <span>
                  <IconButton
                    color="primary"
                    onClick={handleEditSave}
                    disabled={saving}
                    size="small"
                    sx={{ mt: 0.5 }}
                  >
                    <Icon>check</Icon>
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Cancel (Esc)">
                <span>
                  <IconButton
                    onClick={handleEditCancel}
                    disabled={saving}
                    size="small"
                    sx={{ mt: 0.5 }}
                  >
                    <Icon>close</Icon>
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          ) : (
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="h4" fontWeight={700}>
                Division {division?.name}
              </Typography>
              <Tooltip title="Edit division name">
                <IconButton size="small" onClick={handleEditStart}>
                  <Icon sx={{ fontSize: 20 }}>edit</Icon>
                </IconButton>
              </Tooltip>
            </Box>
          )}

          <Typography color="text.secondary" mt={0.5}>
            Manage all meeting minutes for division {division?.name}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Icon>add</Icon>}
          sx={{ borderRadius: "10px" }}
          onClick={() => navigate(`/events/${eventId}/divisions/${divisionId}/minutes/create`)}
        >
          Add Minutes
        </Button>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Total Minutes
                  </Typography>
                  <Typography variant="h3" fontWeight={700} sx={{ color: "#6366f1" }}>
                    {minutes.length}
                  </Typography>
                </Box>
                <Icon sx={{ fontSize: 36, color: "#6366f1", opacity: 0.2 }}>description</Icon>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                Event
              </Typography>
              <Typography variant="h6" fontWeight={700} noWrap mt={0.5}>
                {event?.name}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                Division
              </Typography>
              <Typography variant="h6" fontWeight={700} noWrap mt={0.5}>
                {division?.name}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabel Notulen */}
      <MainCard title="Minutes List">
        {minutes.length === 0 ? (
          <Box textAlign="center" py={5}>
            <Icon sx={{ fontSize: 48, color: "text.disabled" }}>description</Icon>
            <Typography color="text.secondary" mt={1}>
              No minutes for this division yet
            </Typography>
            <Button
              variant="outlined"
              startIcon={<Icon>add</Icon>}
              sx={{ mt: 2, borderRadius: "10px" }}
              onClick={() => navigate(`/events/${eventId}/divisions/${divisionId}/minutes/create`)}
            >
              Add First Minutes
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
                  <TableCell sx={{ fontWeight: 700 }}>Minutes Title</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Meeting Date</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {minutes.map((item, index) => (
                  <TableRow key={item.id} hover>
                    <TableCell>{index + 1}</TableCell>

                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {item.title}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={formatDate(item.meeting_date)}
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
                        onClick={() => navigate(`/minutes/${item.id}`)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </MainCard>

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

export default EventDivision;
