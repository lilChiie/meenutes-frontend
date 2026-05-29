import axios from "axios";

const API_URL = "http://localhost:5000";

export const getAttendance = async () => {
  const res = await axios.get(`${API_URL}/attendance/`);
  return res.data;
};

export const updateAttendance = async ({ id, payload }) => {
  const res = await axios.put(`${API_URL}/attendance/${id}`, payload);
  return res.data;
};

export const createAttendance = async (data) => {
  const res = await axios.post(`${API_URL}/attendance/`, data);
  return res.data;
};

export const deleteAttendance = async (id) => {
  const res = await axios.delete(`${API_URL}/attendance/${id}`);
  return res.data;
};
