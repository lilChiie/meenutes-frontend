import axios from "axios";

const API_URL = "http://localhost:5000";

export const getMeetings = async () => {
  const res = await axios.get(`${API_URL}/meetings/today`);
  return res.data;
};

export const getMeetingsDaily = async () => {
  const res = await axios.get(`${API_URL}/meetings/daily-range`);
  return res.data;
};

export const getMeetingsWeekly = async (params = {}) => {
  const res = await axios.get(`${API_URL}/meetings/weekly`, { params });
  return res.data;
};

export const getMeetingsMonthly = async (month = null, year = null) => {
  const params = {};
  if (month !== null) params.month = month;
  if (year !== null) params.year = year;

  const res = await axios.get(`${API_URL}/meetings/monthly`, { params });
  return res.data;
};

export const createMeeting = async (data) => {
  const res = await axios.post(`${API_URL}/meetings/`, data);
  return res.data;
};

export const updateMeeting = async ({ id, payload }) => {
  const res = await axios.put(`${API_URL}/meetings/${id}`, payload);
  return res.data;
};

export const getMeetingDetail = async (id) => {
  const res = await axios.get(`${API_URL}/meetings/${id}`);
  return res.data;
};

export const deleteMeeting = async (id) => {
  const res = await axios.delete(`${API_URL}/meetings/${id}`);
  return res.data;
};
