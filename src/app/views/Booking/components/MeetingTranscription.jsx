import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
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
  Divider
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Transcribe as TranscribeIcon,
  Delete as DeleteIcon,
  AutoAwesome as AutoAwesomeIcon
} from "@mui/icons-material";

const languageOptions = [
  { code: "id-ID", label: "🇮🇩 Bahasa Indonesia", flag: "🇮🇩" },
  { code: "en-US", label: "🇺🇸 English", flag: "🇺🇸" },
  { code: "ja-JP", label: "🇯🇵 日本語 (Japanese)", flag: "🇯🇵" }
];

const MeetingTranscription = ({
  useSpeechToText,
  setUseSpeechToText,
  isRecording,
  transcript,
  setTranscript,
  interimTranscript,
  speechError,
  selectedLanguage,
  summary,
  isSummarizing,
  summaryError,
  onStartRecording,
  onStopRecording,
  onClearTranscript,
  onLanguageChange,
  onSummarize
}) => {
  const theme = useTheme();

  const handleToggleSpeechToText = (event) => {
    const enabled = event.target.checked;
    setUseSpeechToText(enabled);

    if (!enabled && isRecording) {
      onStopRecording();
    }
  };

  return (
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
            <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center" }}>
              <Box sx={{ display: "flex", gap: 2 }}>
                {!isRecording ? (
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<MicIcon />}
                    onClick={onStartRecording}
                  >
                    Start Recording
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<MicOffIcon />}
                    onClick={onStopRecording}
                  >
                    Stop Recording
                  </Button>
                )}
                <Button
                  variant="outlined"
                  startIcon={<DeleteIcon />}
                  onClick={onClearTranscript}
                  disabled={!transcript && !interimTranscript}
                >
                  Clear Transcript
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={
                    isSummarizing ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <AutoAwesomeIcon />
                    )
                  }
                  onClick={onSummarize}
                  disabled={!transcript.trim() || isSummarizing}
                >
                  {isSummarizing ? "Summarizing..." : "Summarize"}
                </Button>
              </Box>

              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel id="language-select-label">Language</InputLabel>
                <Select
                  labelId="language-select-label"
                  id="language-select"
                  value={selectedLanguage}
                  label="Language"
                  onChange={onLanguageChange}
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
                  {languageOptions.find((l) => l.code === selectedLanguage)?.label.split(" ")[1]})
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
              <TextField
                multiline
                fullWidth
                variant="standard"
                placeholder="No transcript yet. Click 'Start Recording' to begin transcription."
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                InputProps={{
                  disableUnderline: true,
                  sx: {
                    whiteSpace: "pre-wrap",
                    fontSize: "1rem"
                  }
                }}
              />

              {interimTranscript && (
                <Typography
                  variant="body2"
                  sx={{
                    mt: 1,
                    color: theme.palette.text.secondary,
                    fontStyle: "italic",
                    whiteSpace: "pre-wrap"
                  }}
                >
                  {interimTranscript}
                </Typography>
              )}
            </Paper>

            {(summary || summaryError || isSummarizing) && (
              <Box sx={{ mt: 3 }}>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <AutoAwesomeIcon sx={{ color: theme.palette.secondary.main, mr: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    AI-Generated Meeting Summary
                  </Typography>
                </Box>

                {isSummarizing && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      py: 4,
                      gap: 2
                    }}
                  >
                    <CircularProgress />
                    <Typography variant="body2" color="text.secondary">
                      Analyzing transcript and generating summary...
                    </Typography>
                  </Box>
                )}

                {summaryError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {summaryError}
                  </Alert>
                )}

                {summary && !isSummarizing && (
                  <Paper
                    elevation={3}
                    sx={{
                      p: 3,
                      bgcolor: theme.palette.background.default,
                      border: `2px solid ${theme.palette.secondary.light}`,
                      borderRadius: 2
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{
                        whiteSpace: "pre-wrap",
                        lineHeight: 1.8
                      }}
                    >
                      {summary}
                    </Typography>
                  </Paper>
                )}
              </Box>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default MeetingTranscription;