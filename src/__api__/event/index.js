import axios from "axios";

const API_URL = "http://localhost:5000";

// ==================== EVENTS ====================

export const getEvents = async () => {
  const res = await axios.get(
    `${API_URL}/events/`
  );

  return res.data;
};

export const getEventById = async (id) => {
  const res = await axios.get(
    `${API_URL}/events/${id}`
  );

  return res.data;
};

export const getEventsByUser = async (userId) => {
  const res = await axios.get(
    `${API_URL}/events/user/${userId}`
  );

  return res.data;
};

export const createEvent = async (data) => {
  const res = await axios.post(
    `${API_URL}/events/`,
    data
  );

  return res.data;
};

export const updateEvent = async (
  id,
  data
) => {
  const res = await axios.put(
    `${API_URL}/events/${id}`,
    data
  );

  return res.data;
};

export const deleteEvent = async (id) => {
  const res = await axios.delete(
    `${API_URL}/events/${id}`
  );

  return res.data;
};