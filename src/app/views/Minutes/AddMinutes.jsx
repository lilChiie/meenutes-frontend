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
      errors("Title is required");
      return;
    }
    if (!meetingDate) {
      errors("Meeting date is required");
      return;
    }
    if (minutesId) {
      errors("Minutes already saved, continue recording or generate a summary.");
      return;
    }

    // Pastikan user sudah login dan punya id
    const createdBy = user?.id ?? user?.user_id ?? null;
    if (!createdBy) {
      errors("Login session not found, please log in again.");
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
      success("Minutes saved successfully! You can now start recording or generating the summary.");
    } catch (err) {
      errors(err?.response?.data?.message || "Failed to save minutes");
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
          Back
        </Link>
        <Typography color="text.primary" fontSize="0.875rem">
          Add Minutes
        </Typography>
      </Breadcrumbs>

      {/* Page title */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Add Minutes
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
            Minutes Info
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Minutes Title"
              placeholder="e.g. Q2 Team Coordination Meeting"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
              required
              disabled={!!minutesId}
            />
            <TextField
              label="Meeting Date"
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
                label={`Saved · ID #${minutesId}`}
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
              {isSaving ? "Saving..." : minutesId ? "Saved" : "Save Minutes"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AddMeetingMinutes;
