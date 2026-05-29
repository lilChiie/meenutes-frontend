import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid2,
  Button,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Avatar,
  IconButton,
  Tooltip,
  Divider,
  Paper,
  CircularProgress,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import { useSearchParams, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { useMeetingDetail } from "app/hooks/useMeetingDetail";
import {
  ArrowBack as ArrowBackIcon,
  PlayArrow as PlayArrowIcon,
  Stop as StopIcon,
  CalendarToday as CalendarTodayIcon,
  AccessTime as AccessTimeIcon,
  MeetingRoom as MeetingRoomIcon,
  Person as PersonIcon,
  Description as DescriptionIcon,
  Group as GroupIcon,
  Save as SaveIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Transcribe as TranscribeIcon,
  Delete as DeleteIcon
} from "@mui/icons-material";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);

// Styled Components
const MainCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(3),
  marginTop: theme.spacing(3)
}));

const InfoCard = styled(Card)(({ theme }) => ({
  height: "100%",
  transition: "transform 0.2s",
  "&:hover": {
    transform: "translateY(-4px)"
  }
}));

const ParticipantRow = styled(TableRow)(({ theme, checked }) => ({
  backgroundColor: checked ? `${theme.palette.success.light}10` : "inherit",
  "&:hover": {
    backgroundColor: checked ? `${theme.palette.success.light}20` : theme.palette.action.hover
  }
}));

const StatusBadge = styled(Chip)(({ theme, status }) => {
  const colorMap = {
    1: { bg: theme.palette.primary.light, color: theme.palette.primary.main },
    2: { bg: theme.palette.warning.light, color: theme.palette.warning.main },
    3: { bg: theme.palette.success.light, color: theme.palette.success.main },
    4: { bg: theme.palette.error.light, color: theme.palette.error.main }
  };
  const { bg, color } = colorMap[status] || colorMap[1];

  return {
    backgroundColor: bg,
    color,
    fontWeight: 600
  };
});

const MeetingDetailPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  const { data: meetingDetail, isLoading, error } = useMeetingDetail(id);
  const [participants, setParticipants] = useState([]);

  // Speech Recognition State
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [useSpeechToText, setUseSpeechToText] = useState(true);
  const [speechError, setSpeechError] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("id-ID");
  const recognitionRef = useRef(null);
  const languageOptions = [
    { code: "id-ID", label: "🇮🇩 Bahasa Indonesia", flag: "🇮🇩" },
    { code: "en-US", label: "🇺🇸 English", flag: "🇺🇸" },
    { code: "ja-JP", label: "🇯🇵 日本語 (Japanese)", flag: "🇯🇵" }
  ];

  // Update participants when meetingDetail changes
  useEffect(() => {
    if (meetingDetail?.attendances) {
      setParticipants(
        meetingDetail.attendances.map((att) => ({
          participant_id: att.attendance_id,
          name: att.attendee_name,
          email: att.attendee_email,
          attendance_status: att.check_in_time ? "present" : null,
          is_guest: att.is_guest
        }))
      );
    }
  }, [meetingDetail]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError(
        "Speech Recognition is not supported in this browser. Try using Chrome or Edge."
      );
      console.warn("❌ SpeechRecognition API not found.");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (err) {
          console.log("Cleanup: recognition already stopped");
        }
      }
    };
  }, []);

  // Calculate attendance statistics
  const stats = useMemo(() => {
    const total = participants.length;
    const present = participants.filter((p) => p.attendance_status === "present").length;
    const absent = participants.filter((p) => p.attendance_status === "absent").length;
    const pending = total - present - absent;
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;

    return { total, present, absent, pending, attendanceRate };
  }, [participants]);

  const allChecked = participants.every((p) => p.attendance_status === "present");
  const someChecked = participants.some((p) => p.attendance_status === "present") && !allChecked;

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Event handlers
  const handleBack = () => navigate("/booking/calendar");

  const handleStartMeeting = () => {
    console.log("Start meeting:", id);
    // TODO: Implement start meeting logic
  };

  const handleEndMeeting = () => {
    console.log("End meeting:", id);
    // TODO: Implement end meeting logic
  };

  const handleAttendanceToggle = (participantId) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.participant_id === participantId
          ? {
              ...p,
              attendance_status: p.attendance_status === "present" ? null : "present"
            }
          : p
      )
    );
  };

  const handleMarkAbsent = (participantId) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.participant_id === participantId ? { ...p, attendance_status: "absent" } : p
      )
    );
  };

  const handleSelectAll = (event) => {
    const newStatus = event.target.checked ? "present" : null;
    setParticipants((prev) => prev.map((p) => ({ ...p, attendance_status: newStatus })));
  };

  const handleSaveAttendance = () => {
    console.log("Saving attendance:", participants);
    // TODO: Implement save attendance API call
  };

  // Speech Recognition Handlers

  const startRecording = () => {
    console.log("▶️ Start Recording clicked");
    setSpeechError(""); // Clear previous errors

    // Stop existing instance if any
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.log("No active recognition to stop");
      }
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError(
        "Speech Recognition is not supported in this browser. Try using Chrome or Edge."
      );
      console.error("❌ SpeechRecognition API not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = selectedLanguage;

    recognition.onstart = () => {
      console.log("🎙️ Speech recognition started");
      setIsRecording(true);
    };

    recognition.onend = () => {
      console.log("🛑 Speech recognition ended");
      setIsRecording(false);
      setInterimTranscript("");
    };

    recognition.onresult = (event) => {
      console.log("📢 Speech result received");
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcriptPart + " ";
        } else {
          interim += transcriptPart;
        }
      }

      if (final) {
        console.log("📝 Final transcript:", final);
        setTranscript((prev) => prev + final);
      }

      setInterimTranscript(interim);
    };

    recognition.onerror = (event) => {
      console.error("⚠️ Speech recognition error:", event.error);

      let errorMessage = "Speech recognition error: ";
      switch (event.error) {
        case "no-speech":
          errorMessage += "No speech detected. Please try again.";
          break;
        case "audio-capture":
          errorMessage += "No microphone found. Please check your microphone.";
          break;
        case "not-allowed":
          errorMessage += "Microphone permission denied. Please allow microphone access.";
          break;
        case "aborted":
          errorMessage += "Speech recognition aborted.";
          break;
        default:
          errorMessage += event.error;
      }

      setSpeechError(errorMessage);
      setIsRecording(false);
    };

    try {
      recognition.start();
      console.log("🚀 Recognition.start() called");
    } catch (err) {
      console.error("❌ Failed to start recognition:", err);
      setSpeechError("Failed to start recording: " + err.message);
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    console.log("⏹️ Stop Recording clicked");
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error("Error stopping recognition:", err);
      }
      setIsRecording(false);
      setInterimTranscript("");
    }
  };

  const handleClearTranscript = () => {
    setTranscript("");
    setInterimTranscript("");
  };

  const handleToggleSpeechToText = (event) => {
    const enabled = event.target.checked;
    setUseSpeechToText(enabled);

    if (!enabled && isRecording) {
      handleStopRecording();
    }
  };

  const handleLanguageChange = (event) => {
    const newLang = event.target.value;
    setSelectedLanguage(newLang);

    // If recording, restart with new language
    if (isRecording) {
      handleStopRecording();
      // Small delay to ensure previous instance is stopped
      setTimeout(() => {
        startRecording();
      }, 100);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <Container maxWidth="xl">
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "400px"
          }}
        >
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  // Error state
  if (error) {
    return (
      <Container maxWidth="xl">
        <MainCard>
          <Alert severity="error">
            <Typography variant="body1">
              Error loading meeting details: {error.message || "Unknown error"}
            </Typography>
            <Button variant="outlined" onClick={handleBack} sx={{ mt: 2 }}>
              Back to Calendar
            </Button>
          </Alert>
        </MainCard>
      </Container>
    );
  }

  // No data state
  if (!meetingDetail) {
    return (
      <Container maxWidth="xl">
        <MainCard>
          <Alert severity="warning">
            <Typography variant="body1">Meeting not found.</Typography>
            <Button variant="outlined" onClick={handleBack} sx={{ mt: 2 }}>
              Back to Calendar
            </Button>
          </Alert>
        </MainCard>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      <MainCard>
        {/* Header Section */}
        <Box sx={{ mb: 3 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 2,
              mb: 2
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
                  {meetingDetail.meeting_title}
                </Typography>
                <StatusBadge label={meetingDetail.status_name} status={meetingDetail.status_id} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                Meeting ID: #{meetingDetail.meeting_id}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={handleBack}>
                Back
              </Button>
              {meetingDetail.status_id === 1 && (
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<PlayArrowIcon />}
                  onClick={handleStartMeeting}
                >
                  Start Meeting
                </Button>
              )}
              {meetingDetail.status_id === 2 && (
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<StopIcon />}
                  onClick={handleEndMeeting}
                >
                  End Meeting
                </Button>
              )}
            </Box>
          </Box>
        </Box>

        {/* Meeting Information Cards */}
        <Grid2 container spacing={3} sx={{ mb: 3 }}>
          <Grid2 size={{ xs: 12, md: 6, lg: 3 }}>
            <InfoCard elevation={2}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <CalendarTodayIcon sx={{ color: theme.palette.primary.main, mr: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    Date & Time
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {dayjs.utc(meetingDetail.start_date_time).format("MMM D, YYYY")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {dayjs.utc(meetingDetail.start_date_time).format("HH:mm")} -{" "}
                  {dayjs.utc(meetingDetail.end_date_time).format("HH:mm")}
                </Typography>
              </CardContent>
            </InfoCard>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 6, lg: 3 }}>
            <InfoCard elevation={2}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <MeetingRoomIcon sx={{ color: theme.palette.info.main, mr: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    Room
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {meetingDetail.room_name}
                </Typography>
              </CardContent>
            </InfoCard>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 6, lg: 3 }}>
            <InfoCard elevation={2}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <PersonIcon sx={{ color: theme.palette.success.main, mr: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    Organizer
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {meetingDetail.author_name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {meetingDetail.author_email}
                </Typography>
              </CardContent>
            </InfoCard>
          </Grid2>
        </Grid2>

        {/* Meeting Purpose */}
        <Card elevation={2} sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <DescriptionIcon sx={{ color: theme.palette.text.secondary, mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Meeting Purpose
              </Typography>
            </Box>
            <Typography variant="body1" color="text.secondary">
              {meetingDetail.meeting_purpose || "No purpose specified"}
            </Typography>
            {meetingDetail.meeting_notes && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
                  Note: {meetingDetail.meeting_notes}
                </Typography>
              </>
            )}
          </CardContent>
        </Card>

        {/* Attendance Statistics */}
        <Grid2 container spacing={2} sx={{ mb: 3 }}>
          <Grid2 size={12}>
            <Alert severity="info">
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Attendance Rate: {stats.attendanceRate}% ({stats.present} of {stats.total}{" "}
                attendees)
              </Typography>
            </Alert>
          </Grid2>
          <Grid2 size={{ xs: 6, sm: 3 }}>
            <Paper
              elevation={2}
              sx={{ p: 2, textAlign: "center", bgcolor: theme.palette.success.light }}
            >
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.success.dark }}>
                {stats.present}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Present
              </Typography>
            </Paper>
          </Grid2>
          <Grid2 size={{ xs: 6, sm: 3 }}>
            <Paper
              elevation={2}
              sx={{ p: 2, textAlign: "center", bgcolor: theme.palette.error.light }}
            >
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.error.dark }}>
                {stats.absent}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Absent
              </Typography>
            </Paper>
          </Grid2>
          <Grid2 size={{ xs: 6, sm: 3 }}>
            <Paper
              elevation={2}
              sx={{ p: 2, textAlign: "center", bgcolor: theme.palette.warning.light }}
            >
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.warning.dark }}>
                {stats.pending}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pending
              </Typography>
            </Paper>
          </Grid2>
          <Grid2 size={{ xs: 6, sm: 3 }}>
            <Paper
              elevation={2}
              sx={{ p: 2, textAlign: "center", bgcolor: theme.palette.primary.light }}
            >
              <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.dark }}>
                {stats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total
              </Typography>
            </Paper>
          </Grid2>
        </Grid2>

        {/* Participants List */}
        <Card elevation={2}>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <GroupIcon sx={{ color: theme.palette.text.secondary, mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Participants ({participants.length})
                </Typography>
              </Box>
              <Button
                variant="contained"
                color="primary"
                startIcon={<SaveIcon />}
                onClick={handleSaveAttendance}
              >
                Save Attendance
              </Button>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={someChecked}
                        checked={allChecked}
                        onChange={handleSelectAll}
                      />
                    </TableCell>
                    <TableCell>Participant</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {participants.length > 0 ? (
                    participants.map((participant) => (
                      <ParticipantRow
                        key={participant.participant_id}
                        checked={participant.attendance_status === "present"}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={participant.attendance_status === "present"}
                            onChange={() => handleAttendanceToggle(participant.participant_id)}
                          />
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {participant.name}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {participant.email}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          {participant.attendance_status === "present" && (
                            <Chip
                              icon={<CheckCircleIcon />}
                              label="Present"
                              size="small"
                              color="success"
                            />
                          )}
                          {participant.attendance_status === "absent" && (
                            <Chip icon={<CancelIcon />} label="Absent" size="small" color="error" />
                          )}
                          {!participant.attendance_status && (
                            <Chip label="Pending" size="small" color="warning" variant="outlined" />
                          )}
                        </TableCell>

                        <TableCell align="center">
                          {participant.attendance_status !== "absent" && (
                            <Tooltip title="Mark as Absent">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleMarkAbsent(participant.participant_id)}
                              >
                                <CancelIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </ParticipantRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <Typography variant="body2" color="text.secondary">
                          No participants available.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Speech Recognition Card */}
        <Card elevation={2} sx={{ mb: 3 }}>
          <CardContent>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}
            >
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <TranscribeIcon sx={{ color: theme.palette.text.secondary, mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Meeting Transcription
                </Typography>
              </Box>
              <FormControlLabel
                control={
                  <Switch
                    checked={useSpeechToText}
                    onChange={handleToggleSpeechToText}
                    color="primary"
                  />
                }
                label="Enable Speech-to-Text"
              />
            </Box>

            {speechError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {speechError}
              </Alert>
            )}

            {!useSpeechToText && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Speech-to-Text is disabled. Enable it to start recording meeting transcriptions.
              </Alert>
            )}

            {useSpeechToText && (
              <>
                <Box
                  sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center" }}
                >
                  <Box sx={{ display: "flex", gap: 2 }}>
                    {!isRecording ? (
                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<MicIcon />}
                        onClick={startRecording}
                      >
                        Start Recording
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        color="error"
                        startIcon={<MicOffIcon />}
                        onClick={handleStopRecording}
                      >
                        Stop Recording
                      </Button>
                    )}
                    <Button
                      variant="outlined"
                      startIcon={<DeleteIcon />}
                      onClick={handleClearTranscript}
                      disabled={!transcript && !interimTranscript}
                    >
                      Clear Transcript
                    </Button>
                  </Box>

                  {/* ← TAMBAH DROPDOWN INI */}
                  <FormControl size="small" sx={{ minWidth: 200 }}>
                    <InputLabel id="language-select-label">Language</InputLabel>
                    <Select
                      labelId="language-select-label"
                      id="language-select"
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

                {isRecording && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <MicIcon />
                      Recording in progress... (
                      {languageOptions.find((l) => l.code === selectedLanguage)?.flag}{" "}
                      {
                        languageOptions
                          .find((l) => l.code === selectedLanguage)
                          ?.label.split(" ")[1]
                      }
                      )
                    </Box>
                  </Alert>
                )}
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    minHeight: "200px",
                    maxHeight: "400px",
                    overflow: "auto",
                    bgcolor: theme.palette.grey[50]
                  }}
                >
                  {transcript || interimTranscript ? (
                    <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
                      {transcript}
                      {interimTranscript && (
                        <span style={{ color: theme.palette.text.secondary, fontStyle: "italic" }}>
                          {interimTranscript}
                        </span>
                      )}
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="text.secondary" align="center">
                      No transcript yet. Click "Start Recording" to begin transcription.
                    </Typography>
                  )}
                </Paper>
              </>
            )}
          </CardContent>
        </Card>
      </MainCard>
    </Container>
  );
};

export default MeetingDetailPage;
