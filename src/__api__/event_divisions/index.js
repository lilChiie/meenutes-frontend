import axios from "axios";

const API_URL = "http://localhost:5000";

// ==================== EVENT DIVISIONS ====================

export const getEventDivisions = async () => {
  const res = await axios.get(
    `${API_URL}/event-divisions/`
  );

  return res.data;
};

export const getEventDivisionById = async (
  id
) => {
  const res = await axios.get(
    `${API_URL}/event-divisions/${id}`
  );

  return res.data;
};

export const getEventDivisionsByEvent = async (
  eventId
) => {
  const res = await axios.get(
    `${API_URL}/event-divisions/event/${eventId}`
  );

  return res.data;
};

export const createEventDivision = async (
  data
) => {
  const res = await axios.post(
    `${API_URL}/event-divisions/`,
    data
  );

  return res.data;
};

export const updateEventDivision = async (
  id,
  data
) => {
  const res = await axios.put(
    `${API_URL}/event-divisions/${id}`,
    data
  );

  return res.data;
};

export const deleteEventDivision = async (
  id
) => {
  const res = await axios.delete(
    `${API_URL}/event-divisions/${id}`
  );

  return res.data;
};