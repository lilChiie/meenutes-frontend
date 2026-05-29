import { useEffect, useRef, useState } from "react";
import { Box, Button, Typography, Select, MenuItem } from "@mui/material";

const SpeechToText = () => {
  const [languages, setLanguages] = useState([
    { code: "en-US", name: "English (US)" },
    { code: "id-ID", name: "Bahasa Indonesia" },
    { code: "ja-JP", name: "Japanese" }
    // Tambah bahasa lain kalau mau
  ]);

  const [selectedLang, setSelectedLang] = useState("en-US");
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");
  const recognitionRef = useRef(null);

  // Inisialisasi SpeechRecognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.interimResults = true;
    } else {
      alert("Browser Anda tidak mendukung Web Speech API.");
    }
  }, []);

  // Fungsi mulai / berhenti rekam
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

  // Fungsi hapus teks
  const handleClear = () => {
    setText("");
  };

  // Fungsi download hasil teks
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

      {/* Pilih Bahasa */}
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

      {/* Tombol Rekam */}
      <Button
        variant={recording ? "contained" : "outlined"}
        color="primary"
        fullWidth
        onClick={handleRecord}
        sx={{ mb: 2 }}
      >
        {recording ? "Stop Listening" : "Start Listening"}
      </Button>

      {/* Hasil Teks */}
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

      {/* Tombol Clear dan Download */}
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
        🎙️ Suara Anda hanya digunakan untuk proses pengenalan suara melalui Web Speech API dan tidak
        disimpan oleh aplikasi ini.
      </Typography>
    </Box>
  );
};

export default SpeechToText;
