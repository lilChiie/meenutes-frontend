import { useEffect, useRef, useState } from "react";
import { Box, Button, Typography, Select, MenuItem } from "@mui/material";

const SpeechToText = () => {
  const [languages, setLanguages] = useState([
    { code: "en-US", name: "English (US)" },
    { code: "id-ID", name: "Bahasa Indonesia" },
    { code: "ja-JP", name: "Japanese" }
    // Add other languages if needed
  ]);

  const [selectedLang, setSelectedLang] = useState("en-US");
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");
  const recognitionRef = useRef(null);

  // Initialize SpeechRecognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.interimResults = true;
    } else {
      alert("Your browser does not support Web Speech API.");
    }
  }, []);

  // Start / stop recording function
  const handleRecord = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (!recording) {
      recognition.lang = selectedLang;
      recognition.start();
      setRecording(true);
      recognition.onresult = (event) => {
        const result = event.results[0][0].transcript;
        if (event.results[0].isFinal) {
          setText((prev) => prev + " " + result);
        }
      };

      recognition.onerror = (event) => {
        console.error("Speech error:", event.error);
        alert("Error: " + event.error);
        setRecording(false);
      };

      recognition.onend = () => {
        setRecording(false);
      };
    } else {
      recognition.stop();
      setRecording(false);
    }
  };

  // Clear text function
  const handleClear = () => {
    setText("");
  };

  // Download text result function
  const handleDownload = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "speech.txt";
    a.click();
  };

  return (
    <Box
      sx={{
        maxWidth: 500,
        mx: "auto",
        my: 4,
        p: 3,
        borderRadius: 2,
        boxShadow: 2,
        backgroundColor: "background.paper"
      }}
    >
      <Typography variant="h5" gutterBottom>
        Speech to Text
      </Typography>

      {/* Choose Language */}
      <Typography variant="body2" sx={{ mb: 1 }}>
        Language:
      </Typography>
      <Select
        fullWidth
        value={selectedLang}
        onChange={(e) => setSelectedLang(e.target.value)}
        sx={{ mb: 2 }}
      >
        {languages.map((lang) => (
          <MenuItem key={lang.code} value={lang.code}>
            {lang.name}
          </MenuItem>
        ))}
      </Select>

      {/* Record Button */}
      <Button
        variant={recording ? "contained" : "outlined"}
        color="primary"
        fullWidth
        onClick={handleRecord}
        sx={{ mb: 2 }}
      >
        {recording ? "Stop Listening" : "Start Listening"}
      </Button>

      {/* Text Result */}
      <Typography variant="body2" sx={{ mb: 1 }}>
        Result:
      </Typography>
      <Box
        sx={{
          border: "1px solid #ccc",
          borderRadius: 2,
          p: 2,
          minHeight: 100,
          whiteSpace: "pre-wrap",
          mb: 2
        }}
      >
        {text || "(no text yet)"}
      </Box>

      {/* Clear and Download Buttons */}
      <Box sx={{ display: "flex", gap: 2 }}>
        <Button variant="outlined" color="secondary" onClick={handleClear}>
          Clear
        </Button>
        <Button variant="contained" color="success" disabled={!text} onClick={handleDownload}>
          Download
        </Button>
      </Box>

      {/* Disclaimer */}
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ mt: 2, display: "block", textAlign: "center" }}
      >
        🎙️ Your voice is only used for the speech recognition process via the Web Speech API and is not
        stored by this application.
      </Typography>
    </Box>
  );
};

export default SpeechToText;
