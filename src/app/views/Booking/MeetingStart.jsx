import React, { useState, useEffect, useRef } from "react";
import { Box, Container, Typography, Card, Button, Alert, CircularProgress } from "@mui/material";
import { styled } from "@mui/material/styles";
import { useSearchParams, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { useMeetingDetail } from "app/hooks/useMeetingDetail";
import { useEmployees } from "app/hooks/useEmployees";
import {
  ArrowBack as ArrowBackIcon,
  PlayArrow as PlayArrowIcon,
  Stop as StopIcon
} from "@mui/icons-material";
import { getAttendance, updateAttendance, createAttendance, getSummary } from "@api";
import { errors, success, warnings } from "app/components/ToastNotification";
import utc from "dayjs/plugin/utc";

// Import komponen-komponen baru
import MeetingInfo from "./components/MeetingInfo";
import AttendeeManagement from "./components/AttendeeManagement";
import MeetingTranscription from "./components/MeetingTranscription";

dayjs.extend(utc);

// Styled Components
const MainCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(3),
  marginTop: theme.spacing(3)
}));

const MeetingDetailPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  const { data: meetingDetail, isLoading, error } = useMeetingDetail(id);
  const [participants, setParticipants] = useState([]);

  // Attendee Management State
  const [search, setSearch] = useState("");
  const [guest, setGuest] = useState({ name: "", email: "" });
  const [attendeeError, setAttendeeError] = useState("");
  const [isSavingAttendance, setIsSavingAttendance] = useState(false);

  // Fetch employees using search state
  const { data: employees = [], isLoading: isEmployeesLoading } = useEmployees(search);

  // Speech Recognition State
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [useSpeechToText, setUseSpeechToText] = useState(true);
  const [speechError, setSpeechError] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("id-ID");
  const recognitionRef = useRef(null);

  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  // Update participants when meetingDetail changes
  useEffect(() => {
    if (meetingDetail?.attendances) {
      setParticipants(
        meetingDetail.attendances.map((att) => ({
          participant_id: att.attendance_id,
          employee_id: att.employee_id || null,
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
      const errorMsg =
        "Speech Recognition is not supported in this browser. Try using Chrome or Edge.";
      setSpeechError(errorMsg);
      warnings(errorMsg);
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

  // Event handlers
  const handleBack = () => navigate("/booking/calendar");

  const handleStartMeeting = () => {
    // TODO: Implement start meeting logic
    success("Meeting started");
  };

  const handleEndMeeting = () => {
    // TODO: Implement end meeting logic
    success("Meeting ended");
  };

  const handleSaveAttendance = async () => {
    if (!id) {
      const errorMsg = "Meeting ID is missing";
      setAttendeeError(errorMsg);
      errors(errorMsg);
      setTimeout(() => setAttendeeError(""), 3000);
      return;
    }

    if (participants.length === 0) {
      const errorMsg = "No attendees to save";
      setAttendeeError(errorMsg);
      errors(errorMsg);
      setTimeout(() => setAttendeeError(""), 3000);
      return;
    }

    setIsSavingAttendance(true);
    setAttendeeError("");

    try {
      const existingAttendance = await getAttendance();
      const meetingAttendance = Array.isArray(existingAttendance)
        ? existingAttendance.filter((att) => att.meeting_id === parseInt(id))
        : [];

      const savePromises = participants.map(async (participant) => {
        const existingRecord = meetingAttendance.find(
          (att) =>
            (participant.employee_id && att.employee_id === participant.employee_id) ||
            (participant.is_guest &&
              att.attendee_name === participant.name &&
              att.attendee_email === participant.email)
        );

        const attendanceData = {
          meeting_id: parseInt(id),
          employee_id: participant.employee_id || null,
          attendee_name: participant.name,
          attendee_email: participant.email || null,
          is_guest: participant.is_guest ? 1 : 0,
          check_in_time:
            participant.attendance_status === "present"
              ? dayjs().utc().format("YYYY-MM-DD HH:mm:ss")
              : null,
          attendance_status:
            participant.attendance_status === "present"
              ? "present"
              : participant.attendance_status === "absent"
                ? "absent"
                : "pending"
        };

        if (existingRecord && existingRecord.attendance_id) {
          return updateAttendance({
            id: existingRecord.attendance_id,
            payload: attendanceData
          });
        } else {
          return createAttendance(attendanceData);
        }
      });

      await Promise.all(savePromises);
      setAttendeeError("");
      success(`Attendance saved successfully for ${participants.length} attendee(s)`);
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message || "Failed to save attendance";
      setAttendeeError(errorMsg);
      errors(errorMsg);
      setTimeout(() => setAttendeeError(""), 5000);
    } finally {
      setIsSavingAttendance(false);
    }
  };

  // Speech Recognition Handlers
  const startRecording = () => {
    setSpeechError("");

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        // No active recognition to stop
      }
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      const errorMsg =
        "Speech Recognition is not supported in this browser. Try using Chrome or Edge.";
      setSpeechError(errorMsg);
      errors(errorMsg);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = selectedLanguage;

    recognition.onstart = () => {
      setIsRecording(true);
      success("Recording started");
    };

    recognition.onend = () => {
      setIsRecording(false);
      setInterimTranscript("");
    };

    recognition.onresult = (event) => {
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
        setTranscript((prev) => prev + final);
      }

      setInterimTranscript(interim);
    };

    recognition.onerror = (event) => {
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
      errors(errorMessage);
      setIsRecording(false);
    };

    try {
      recognition.start();
    } catch (err) {
      const errorMsg = "Failed to start recording: " + err.message;
      setSpeechError(errorMsg);
      errors(errorMsg);
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        success("Recording stopped");
      } catch (err) {
        errors("Error stopping recognition: " + err.message);
      }
      setIsRecording(false);
      setInterimTranscript("");
    }
  };

  const handleClearTranscript = () => {
    setTranscript("");
    setInterimTranscript("");
    setSummary("");
    setSummaryError("");
    success("Transcript cleared");
  };

  const handleLanguageChange = (event) => {
    const newLang = event.target.value;
    setSelectedLanguage(newLang);

    if (isRecording) {
      handleStopRecording();
      setTimeout(() => {
        startRecording();
      }, 100);
    }
  };

  const handleSummarize = async () => {
    if (!transcript.trim()) {
      const errorMsg = "No transcript available to summarize.";
      setSummaryError(errorMsg);
      errors(errorMsg);
      return;
    }

    setIsSummarizing(true);
    setSummaryError("");
    setSummary("");

    try {
      const data = await getSummary({ transcript: transcript.trim() });

      const summaryText =
        data?.summary ||
        data?.data?.summary ||
        data?.result ||
        data?.content ||
        (typeof data === "string" ? data : "");

      if (summaryText) {
        setSummary(summaryText);
        success("Summary generated successfully");
      } else {
        const errorMsg = "Failed to generate summary. Please try again.";
        setSummaryError(errorMsg);
        errors(errorMsg);
      }
    } catch (err) {
      const errorMsg = "Error generating summary: " + err.message;
      setSummaryError(errorMsg);
      errors(errorMsg);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleAddGuest = () => {
    if (!guest.name.trim()) {
      const errorMsg = "Guest name is required";
      setAttendeeError(errorMsg);
      errors(errorMsg);
      setTimeout(() => setAttendeeError(""), 3000);
      return;
    }

    const alreadyExists = participants.some(
      (p) => p.is_guest === 1 && p.name.toLowerCase() === guest.name.trim().toLowerCase()
    );

    if (alreadyExists) {
      const errorMsg = "Guest already added";
      setAttendeeError(errorMsg);
      errors(errorMsg);
      setTimeout(() => setAttendeeError(""), 3000);
      return;
    }

    const newGuest = {
      participant_id: Date.now(),
      employee_id: null,
      name: guest.name.trim(),
      email: guest.email.trim() || null,
      attendance_status: null,
      is_guest: 1
    };

    setParticipants((prev) => [...prev, newGuest]);
    setGuest({ name: "", email: "" });
    setAttendeeError("");
    success(`Guest "${guest.name.trim()}" added successfully`);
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
        {/* Header Actions */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 1,
            mb: 3
          }}
        >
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

        {/* Meeting Info Component */}
        <MeetingInfo meetingDetail={meetingDetail} />

        {/* Attendee Management Component */}
        <AttendeeManagement
          participants={participants}
          setParticipants={setParticipants}
          employees={employees}
          isEmployeesLoading={isEmployeesLoading}
          search={search}
          setSearch={setSearch}
          guest={guest}
          setGuest={setGuest}
          attendeeError={attendeeError}
          setAttendeeError={setAttendeeError}
          isSavingAttendance={isSavingAttendance}
          onSaveAttendance={handleSaveAttendance}
          onAddGuest={handleAddGuest}
        />

        {/* Meeting Transcription Component */}
        <MeetingTranscription
          useSpeechToText={useSpeechToText}
          setUseSpeechToText={setUseSpeechToText}
          isRecording={isRecording}
          transcript={transcript}
          setTranscript={setTranscript}
          interimTranscript={interimTranscript}
          speechError={speechError}
          selectedLanguage={selectedLanguage}
          summary={summary}
          isSummarizing={isSummarizing}
          summaryError={summaryError}
          onStartRecording={startRecording}
          onStopRecording={handleStopRecording}
          onClearTranscript={handleClearTranscript}
          onLanguageChange={handleLanguageChange}
          onSummarize={handleSummarize}
        />
      </MainCard>
    </Container>
  );
};

export default MeetingDetailPage;
