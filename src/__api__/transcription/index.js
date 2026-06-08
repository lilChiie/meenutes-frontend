import axios from "axios";

const API_URL = "http://localhost:5000";

// ── Interceptor: selalu attach token dari localStorage ──────────────────────
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const appendTranscript = async (id, text) => {
  const res = await axios.patch(`${API_URL}/transcription/${id}/transcript`, { text });
  return res.data;
};

export const saveSummaryToDb = async (id, summary) => {
  const res = await axios.patch(`${API_URL}/transcription/${id}/summary`, { summary });
  return res.data;
};
