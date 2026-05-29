import axios from "axios";

const API_URL = "http://localhost:5000";

export const getMeetingRooms = async () => {
  const res = await axios.get(`${API_URL}/meeting_rooms/`);
  return res.data;
};

export const updateMeetingRoom = async ({ id, payload }) => {
  const res = await axios.put(`${API_URL}/meeting_rooms/${id}`, payload);
  return res.data;
};

export const createMeetingRoom = async (data) => {
  const res = await axios.post(`${API_URL}/meeting_rooms/`, data);
  return res.data;
};

export const deleteMeetingRoom = async (id) => {
  const res = await axios.delete(`${API_URL}/meeting_rooms/${id}`);
  return res.data;
};
