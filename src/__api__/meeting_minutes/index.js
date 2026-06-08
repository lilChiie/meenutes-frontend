import axios from "axios";

const API_URL = "http://localhost:5000";

export const getMinutes = async () => {
  const res = await axios.get(`${API_URL}/meeting-minutes/`);

  return res.data;
};

export const getMinuteById = async (id) => {
  const res = await axios.get(`${API_URL}/meeting-minutes/${id}`);

  return res.data;
};

export const createMinutes = async (data) => {
  const res = await axios.post(`${API_URL}/meeting-minutes/`, data);

  return res.data;
};

export const updateMinutes = async (id, data) => {
  const res = await axios.put(`${API_URL}/meeting-minutes/${id}`, data);

  return res.data;
};

export const deleteMinutes = async (id) => {
  const res = await axios.delete(`${API_URL}/meeting-minutes/${id}`);

  return res.data;
};

export const getMinutesByEvent = async (eventId) => {
  const res = await axios.get(`${API_URL}/meeting-minutes/event/${eventId}`);

  return res.data;
};

export const getMinutesByEventDivision = async (eventDivisionId) => {
  const res = await axios.get(`${API_URL}/meeting-minutes/event-division/${eventDivisionId}`);

  return res.data;
};

export const getMinutesByInternalDivision = async (internalDivisionId) => {
  const res = await axios.get(`${API_URL}/meeting-minutes/internal-division/${internalDivisionId}`);

  return res.data;
};

export const getMinutesByInternal = async () => {
  const res = await axios.get(`${API_URL}/meeting-minutes/internal`);

  return res.data;
};

export const getMeetingMinutesMonthly = async (year, month) => {
  const res = await axios.get(`${API_URL}/meeting-minutes/monthly`, {
    params: { year, month }
  });
  return res.data;
};

export const getMeetingMinutesWeekly = async (year, week) => {
  const res = await axios.get(`${API_URL}/meeting-minutes/weekly`, {
    params: { year, week }
  });

  return res.data;
};

export const getMeetingMinutesDaily = async (date) => {
  const res = await axios.get(`${API_URL}/meeting-minutes/daily`, {
    params: { date }
  });

  return res.data;
};
