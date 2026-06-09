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
  Stack,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  IconButton,
  Tooltip
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Transcribe as TranscribeIcon,
  Delete as DeleteIcon,
  AutoAwesome as AutoAwesomeIcon,
  ArrowBack as ArrowBackIcon,
  NavigateNext as NavigateNextIcon,
  CalendarToday as CalendarTodayIcon,
  Badge as BadgeIcon,
  Edit as EditIcon,
  WarningAmber as WarningAmberIcon,
  Check as CheckIcon,
  Close as CloseIcon
} from "@mui/icons-material";
import {
  appendTranscript,
  saveSummaryToDb,
  getMinuteById,
  getSummary,
  deleteMinutes,
  updateMinutes
} from "@api";
import { errors, success, warnings } from "app/components/ToastNotification";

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

const languageOptions = [
  { code: "id-ID", label: "🇮🇩 Bahasa Indonesia" },
  { code: "en-US", label: "🇺🇸 English" },
  { code: "ja-JP", label: "🇯🇵 日本語 (Japanese)" }
];

const MinutesDetail = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const context = detectContext(params, location.pathname);

  // ── Minute detail ────────────────────────────────────────────────────────────
  const [minuteDetail, setMinuteDetail] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(true);
  const [detailError, setDetailError] = useState("");

  const minutesIdRef = useRef(null);

  // ── Edit info state ──────────────────────────────────────────────────────────
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editInfoError, setEditInfoError] = useState("");
  const [isSavingInfo, setIsSavingInfo] = useState(false);

  // ── Transcript ───────────────────────────────────────────────────────────────
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [useSpeechToText, setUseSpeechToText] = useState(true);
  const [speechError, setSpeechError] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("id-ID");
  const [isRecording, setIsRecording] = useState(false);

  const recognitionRef = useRef(null);
  const isRecordingRef = useRef(false);
  const selectedLanguageRef = useRef("id-ID");

  // ── Summary ──────────────────────────────────────────────────────────────────
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  // ── Delete dialog ─────────────────────────────────────────────────────────────
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Fetch minute detail on mount ─────────────────────────────────────────────
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const id = params.minuteId || params.id;
        if (!id) throw new Error("Minutes ID not found in URL");

        const data = await getMinuteById(id);
        setMinuteDetail(data);
        minutesIdRef.current = data.id;

        if (data.transcript) setTranscript(data.transcript);
        if (data.summary) setSummary(data.summary);
      } catch (err) {
        const msg = err?.response?.data?.message || err.message || "Failed to load minutes details";
        setDetailError(msg);
        errors(msg);
      } finally {
        setIsLoadingDetail(false);
      }
    };
    fetchDetail();
  }, []);

  useEffect(() => {
    selectedLanguageRef.current = selectedLanguage;
  }, [selectedLanguage]);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      const msg = "Speech Recognition is not supported by this browser. Use Chrome or Edge.";
      setSpeechError(msg);
      warnings(msg);
    }
  }, []);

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

  // ── Edit Info Handlers ───────────────────────────────────────────────────────
  const handleEditInfoStart = () => {
    setEditTitle(minuteDetail?.title || "");
    // Format date ke "YYYY-MM-DD" untuk input type="date"
    const raw = minuteDetail?.meeting_date;
    if (raw) {
      const d = new Date(raw.includes("T") || raw.includes(" ") ? raw : `${raw}T00:00`);
      setEditDate(isNaN(d) ? "" : d.toISOString().slice(0, 10));
    } else {
      setEditDate("");
    }
    setEditInfoError("");
    setIsEditingInfo(true);
  };

  const handleEditInfoCancel = () => {
    setIsEditingInfo(false);
    setEditInfoError("");
  };

  const handleEditInfoSave = async () => {
    const trimmedTitle = editTitle.trim();

    if (!trimmedTitle) {
      setEditInfoError("Title cannot be empty.");
      return;
    }
    if (!editDate) {
      setEditInfoError("Date cannot be empty.");
      return;
    }

    const unchanged =
      trimmedTitle === minuteDetail?.title && editDate === minuteDetail?.meeting_date?.slice(0, 10);

    if (unchanged) {
      setIsEditingInfo(false);
      return;
    }

    try {
      setIsSavingInfo(true);
      setEditInfoError("");
      await updateMinutes(minutesIdRef.current, {
        title: trimmedTitle,
        meeting_date: editDate
      });
      setMinuteDetail((prev) => ({ ...prev, title: trimmedTitle, meeting_date: editDate }));
      setIsEditingInfo(false);
      success("Minutes info updated successfully.");
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Failed to save changes.";
      setEditInfoError(msg);
      errors(msg);
    } finally {
      setIsSavingInfo(false);
    }
  };

  // ── Speech ───────────────────────────────────────────────────────────────────
  const spawnRecognition = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = selectedLanguageRef.current;

    rec.onstart = () => setIsRecording(true);

    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const part = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          const finalText = part.trim();
          if (!finalText) continue;
          setTranscript((prev) => (prev ? prev + " " + finalText : finalText));
          const id = minutesIdRef.current;
          if (id) {
            appendTranscript(id, finalText).catch((e) =>
              console.error("Failed to append transcript:", e)
            );
          }
        } else {
          interim += part;
        }
      }
      setInterimTranscript(interim);
    };

    rec.onerror = (e) => {
      console.error("speech error:", e.error);
      if (e.error === "not-allowed") {
        errors("Microphone permission denied");
        isRecordingRef.current = false;
        setIsRecording(false);
      }
    };

    rec.onend = () => {
      if (isRecordingRef.current) {
        setTimeout(() => {
          if (!isRecordingRef.current) return;
          try {
            const next = spawnRecognition();
            recognitionRef.current = next;
            next.start();
          } catch (e) {
            console.log("restart failed:", e);
          }
        }, 300);
      } else {
        setIsRecording(false);
        setInterimTranscript("");
      }
    };

    return rec;
  };

  const startRecording = () => {
    setSpeechError("");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      errors("Speech Recognition is not supported. Use Chrome or Edge.");
      return;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    isRecordingRef.current = true;
    const rec = spawnRecognition();
    recognitionRef.current = rec;
    try {
      rec.start();
    } catch (e) {
      console.error("start failed:", e);
      errors("Failed to start recording");
    }
  };

  const handleStopRecording = () => {
    isRecordingRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsRecording(false);
    setInterimTranscript("");
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setSelectedLanguage(newLang);
    selectedLanguageRef.current = newLang;
    if (isRecording) {
      handleStopRecording();
      setTimeout(startRecording, 300);
    }
  };

  const handleToggleSpeech = (e) => {
    setUseSpeechToText(e.target.checked);
    if (!e.target.checked && isRecording) handleStopRecording();
  };

  // ── Summarize ────────────────────────────────────────────────────────────────
  const handleSummarize = async () => {
    if (!transcript.trim()) {
      const msg = "No transcription to summarize yet.";
      setSummaryError(msg);
      errors(msg);
      return;
    }
    setIsSummarizing(true);
    setSummaryError("");
    setSummary("");
    try {
      const response = await getSummary({ transcript: transcript.trim() });
      setSummary(response.summary);
      if (minutesIdRef.current) {
        try {
          await saveSummaryToDb(minutesIdRef.current, response.summary);
        } catch (e) {
          console.error("Failed to save summary to DB:", e);
        }
      }
      success("Summary generated successfully!");
    } catch (err) {
      const msg = err.message || "Failed to generate summary.";
      setSummaryError(msg);
      errors(msg);
    } finally {
      setIsSummarizing(false);
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────────────
  const handleDeleteMinutes = async () => {
    if (!minutesIdRef.current) return;
    setIsDeleting(true);
    try {
      await deleteMinutes(minutesIdRef.current);
      success("Minutes deleted successfully.");
      setDeleteDialogOpen(false);
      navigate(-1);
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Failed to delete minutes.";
      errors(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────────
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
          Minutes Details
        </Typography>
      </Breadcrumbs>

      {/* Page title */}
      <Box
        sx={{
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 1
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Minutes Details
          </Typography>
          <Chip
            label={context.label}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ mt: 0.5 }}
          />
        </Box>

        {minuteDetail && (
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => setDeleteDialogOpen(true)}
            disabled={isDeleting}
          >
            Delete Minutes
          </Button>
        )}
      </Box>

      {/* ── Card 1: Info Notulen ──────────────────────────────────────────── */}
      <Card elevation={2} sx={{ mb: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2
            }}
          >
            <Typography variant="h6" fontWeight={600}>
              Minutes Info
            </Typography>

            {/* Tombol edit / simpan / batal */}
            {minuteDetail && !isLoadingDetail && !detailError && (
              <Box display="flex" gap={0.5}>
                {isEditingInfo ? (
                  <>
                    <Tooltip title="Save">
                      <span>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={handleEditInfoSave}
                          disabled={isSavingInfo}
                        >
                          {isSavingInfo ? (
                            <CircularProgress size={16} />
                          ) : (
                            <CheckIcon fontSize="small" />
                          )}
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Cancel">
                      <span>
                        <IconButton
                          size="small"
                          onClick={handleEditInfoCancel}
                          disabled={isSavingInfo}
                        >
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </>
                ) : (
                  <Tooltip title="Edit title & date">
                    <IconButton size="small" onClick={handleEditInfoStart}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            )}
          </Box>

          {isLoadingDetail ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, py: 2 }}>
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">
                Loading minutes details...
              </Typography>
            </Box>
          ) : detailError ? (
            <Alert severity="error">{detailError}</Alert>
          ) : minuteDetail ? (
            <Stack spacing={0} divider={<Divider flexItem />}>
              {/* Judul */}
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, py: 1.5 }}>
                <BadgeIcon fontSize="small" sx={{ color: theme.palette.text.secondary, mt: 0.3 }} />
                <Box flex={1}>
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>
                    Minutes Title
                  </Typography>
                  {isEditingInfo ? (
                    <TextField
                      autoFocus
                      size="small"
                      fullWidth
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") handleEditInfoCancel();
                      }}
                      disabled={isSavingInfo}
                      error={!!editInfoError && !editTitle.trim()}
                      sx={{ mt: 0.5 }}
                    />
                  ) : (
                    <Typography variant="body1" fontWeight={600}>
                      {minuteDetail.title}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Tanggal */}
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, py: 1.5 }}>
                <CalendarTodayIcon
                  fontSize="small"
                  sx={{ color: theme.palette.text.secondary, mt: 0.3 }}
                />
                <Box flex={1}>
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>
                    Meeting Date
                  </Typography>
                  {isEditingInfo ? (
                    <TextField
                      type="date"
                      size="small"
                      fullWidth
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      disabled={isSavingInfo}
                      error={!!editInfoError && !editDate}
                      sx={{ mt: 0.5 }}
                      InputLabelProps={{ shrink: true }}
                    />
                  ) : (
                    <Typography variant="body1">
                      {new Date(
                        minuteDetail.meeting_date.includes("T") ||
                          minuteDetail.meeting_date.includes(" ")
                          ? minuteDetail.meeting_date
                          : `${minuteDetail.meeting_date}T00:00`
                      ).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                      })}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Error inline */}
              {isEditingInfo && editInfoError && (
                <Alert severity="error" sx={{ mt: 0.5 }}>
                  {editInfoError}
                </Alert>
              )}

              {/* ID badge */}
              <Box sx={{ pt: 1.5 }}>
                <Chip
                  label={`ID #${minuteDetail.id}`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Box>
            </Stack>
          ) : null}
        </CardContent>
      </Card>

      {/* ── Card 2: Transkripsi ───────────────────────────────────────────── */}
      <Card elevation={2} sx={{ mb: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <TranscribeIcon sx={{ color: theme.palette.text.secondary }} />
              <Typography variant="h6" fontWeight={600}>
                Meeting Transcription
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch checked={useSpeechToText} onChange={handleToggleSpeech} color="primary" />
              }
              label="Speech-to-Text"
            />
          </Box>

          {speechError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {speechError}
            </Alert>
          )}

          {!useSpeechToText && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Speech-to-Text disabled. You can type or paste the transcription text manually.
            </Alert>
          )}

          {useSpeechToText && (
            <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center" }}>
              {!isRecording ? (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<MicIcon />}
                  onClick={startRecording}
                >
                  Start Record
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<MicOffIcon />}
                  onClick={handleStopRecording}
                >
                  Stop Record
                </Button>
              )}
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Language</InputLabel>
                <Select
                  value={selectedLanguage}
                  label="Language"
                  onChange={handleLanguageChange}
                  disabled={isRecording}
                >
                  {languageOptions.map((lang) => (
                    <MenuItem key={lang.code} value={lang.code}>
                      {lang.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}

          {isRecording ? (
            <Alert severity="success" sx={{ mb: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <MicIcon />
                Recording... ({languageOptions.find((l) => l.code === selectedLanguage)?.label}
                )
                {!minutesIdRef.current &&
                  " · Save minutes to save transcription to the database"}
              </Box>
            </Alert>
          ) : (
            <Alert severity="info" icon={<EditIcon />} sx={{ mb: 2 }}>
              You can type or paste text directly in the editor below.
            </Alert>
          )}

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              minHeight: 200,
              maxHeight: 400,
              overflow: "auto",
              bgcolor: theme.palette.grey[50]
            }}
          >
            <TextField
              multiline
              fullWidth
              variant="standard"
              placeholder="No transcription yet. Click 'Start Record' or type/paste text here."
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              InputProps={{
                disableUnderline: true,
                sx: { whiteSpace: "pre-wrap", fontSize: "1rem" }
              }}
            />
            {interimTranscript && (
              <Typography
                variant="body2"
                sx={{ mt: 1, color: theme.palette.text.secondary, fontStyle: "italic" }}
              >
                {interimTranscript}
              </Typography>
            )}
          </Paper>

          <Box sx={{ display: "flex", gap: 1.5, mt: 2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              color="secondary"
              startIcon={
                isSummarizing ? <CircularProgress size={18} color="inherit" /> : <AutoAwesomeIcon />
              }
              onClick={handleSummarize}
              disabled={!transcript.trim() || isSummarizing}
            >
              {isSummarizing ? "Generating Summary..." : "Generate Summary (Gemini)"}
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => {
                setTranscript("");
                setInterimTranscript("");
                setSummary("");
                setSummaryError("");
              }}
              disabled={!transcript && !interimTranscript}
            >
              Delete Transcription
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* ── Card 3: Summary ──────────────────────────────────────────────── */}
      {(summary || summaryError || isSummarizing) && (
        <Card elevation={2}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <AutoAwesomeIcon sx={{ color: theme.palette.secondary.main }} />
              <Typography variant="h6" fontWeight={600}>
                AI Summary (Gemini 2.5 Flash)
              </Typography>
            </Box>

            {isSummarizing && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  py: 4,
                  justifyContent: "center"
                }}
              >
                <CircularProgress />
                <Typography variant="body2" color="text.secondary">
                  Analyzing transcription and generating summary...
                </Typography>
              </Box>
            )}

            {summaryError && <Alert severity="error">{summaryError}</Alert>}

            {summary && !isSummarizing && (
              <>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    bgcolor: theme.palette.background.default,
                    border: `2px solid ${theme.palette.secondary.light}`,
                    borderRadius: 2
                  }}
                >
                  <Typography variant="body1" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.8 }}>
                    {summary}
                  </Typography>
                </Paper>
                <Alert severity="info" sx={{ mt: 2 }}>
                  This summary is automatically saved to the database.
                </Alert>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Dialog Konfirmasi Hapus ───────────────────────────────────────── */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => !isDeleting && setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningAmberIcon color="error" />
          Delete Minutes
        </DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete these minutes?</DialogContentText>
          {minuteDetail && (
            <Paper
              variant="outlined"
              sx={{
                mt: 2,
                p: 2,
                borderRadius: 2,
                bgcolor: theme.palette.error.light + "22",
                borderColor: theme.palette.error.light
              }}
            >
              <Typography variant="body2" fontWeight={600} color="text.primary">
                {minuteDetail.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(
                  minuteDetail.meeting_date.includes("T") || minuteDetail.meeting_date.includes(" ")
                    ? minuteDetail.meeting_date
                    : `${minuteDetail.meeting_date}T00:00`
                ).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric"
                })}
              </Typography>
            </Paper>
          )}
          <Alert severity="error" sx={{ mt: 2 }} icon={false}>
            <Typography variant="caption">
              This action <strong>cannot be undone</strong>. Saved transcript and summary will also be deleted.
            </Typography>
          </Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            disabled={isDeleting}
            variant="outlined"
            color="inherit"
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteMinutes}
            disabled={isDeleting}
            variant="contained"
            color="error"
            startIcon={isDeleting ? <CircularProgress size={16} color="inherit" /> : <DeleteIcon />}
          >
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MinutesDetail;
