import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Alert,
  Paper,
  CircularProgress,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Chip,
  Breadcrumbs,
  Link,
  Stack
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Transcribe as TranscribeIcon,
  Delete as DeleteIcon,
  AutoAwesome as AutoAwesomeIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
  NavigateNext as NavigateNextIcon,
  CheckCircle as CheckCircleIcon
} from "@mui/icons-material";
import { createMinutes, appendTranscript, saveSummaryToDb } from "@api";
import { errors, success, warnings } from "app/components/ToastNotification";
import useAuth from "app/hooks/useAuth";

// ─── Helper: detect context from current pathname ──────────────────────────
const detectContext = (params, pathname) => {
  if (params.eventId && params.divisionId) {
    return {
      type: "event_division",
      event_id: parseInt(params.eventId),
      event_division_id: parseInt(params.divisionId),
      internal_division_id: null,
      label: "Event Division Meeting"
    };
  }
  if (params.eventId && !params.divisionId) {
    return {
      type: "event",
      event_id: parseInt(params.eventId),
      event_division_id: null,
      internal_division_id: null,
      label: "Event Meeting"
    };
  }
  if (params.divisionId && pathname.includes("internal")) {
    return {
      type: "internal_division",
      event_id: null,
      event_division_id: null,
      internal_division_id: parseInt(params.divisionId),
      label: "Internal Division Meeting"
    };
  }
  return {
    type: "internal",
    event_id: null,
    event_division_id: null,
    internal_division_id: null,
    label: "Internal Meeting"
  };
};

// ══════════════════════════════════════════════════════════════════════════════
const AddMeetingMinutes = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const context = detectContext(params, location.pathname);

  // ── Auth ─────────────────────────────────────────────────────────────────────
  const { user } = useAuth();

  // ── Form fields ─────────────────────────────────────────────────────────────
  const [title, setTitle] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [minutesId, setMinutesId] = useState(null);
  const minutesIdRef = useRef(null);

  // Refs — tidak menyebabkan re-render, aman diakses di dalam closure
  const recognitionRef = useRef(null);
  const isRecordingRef = useRef(false);
  const selectedLanguageRef = useRef("id-ID");

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isRecordingRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const handleSave = async () => {
    if (!title.trim()) {
      errors("Judul wajib diisi");
      return;
    }
    if (!meetingDate) {
      errors("Tanggal meeting wajib diisi");
      return;
    }
    if (minutesId) {
      errors("Notulen sudah disimpan, lanjutkan rekam atau buat summary.");
      return;
    }

    // Pastikan user sudah login dan punya id
    const createdBy = user?.id ?? user?.user_id ?? null;
    if (!createdBy) {
      errors("Sesi login tidak ditemukan, silakan login ulang.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await createMinutes({
        title: title.trim(),
        meeting_date: meetingDate,
        event_id: context.event_id,
        event_division_id: context.event_division_id,
        internal_division_id: context.internal_division_id,
        created_by: createdBy
      });

      const newId = res.id;
      setMinutesId(newId);
      minutesIdRef.current = newId;
      success("Notulen berhasil disimpan! Sekarang bisa mulai rekam atau buat summary.");
    } catch (err) {
      errors(err?.response?.data?.message || "Gagal menyimpan notulen");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", p: { xs: 2, md: 3 } }}>
      {/* Breadcrumb */}
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
        <Link
          component="button"
          underline="hover"
          color="inherit"
          onClick={() => navigate(-1)}
          sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
        >
          <ArrowBackIcon fontSize="small" />
          Kembali
        </Link>
        <Typography color="text.primary" fontSize="0.875rem">
          Tambah Notulen
        </Typography>
      </Breadcrumbs>

      {/* Page title */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Tambah Notulen
        </Typography>
        <Chip
          label={context.label}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ mt: 0.5 }}
        />
      </Box>

      <Card elevation={2} sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
            Informasi Notulen
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Judul Notulen"
              placeholder="contoh: Rapat Koordinasi Tim Q2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
              required
              disabled={!!minutesId}
            />
            <TextField
              label="Tanggal Meeting"
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              inputProps={{ max: "9999-12-31" }}
              disabled={!!minutesId}
            />
          </Stack>

          <Box
            sx={{
              mt: 3,
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 2
            }}
          >
            {minutesId && (
              <Chip
                label={`Tersimpan · ID #${minutesId}`}
                color="success"
                size="small"
                icon={<CheckCircleIcon />}
              />
            )}
            <Button
              variant="contained"
              size="large"
              color={minutesId ? "success" : "primary"}
              startIcon={isSaving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
              onClick={handleSave}
              disabled={isSaving || !!minutesId}
            >
              {isSaving ? "Menyimpan..." : minutesId ? "Sudah Disimpan" : "Simpan Notulen"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AddMeetingMinutes;
