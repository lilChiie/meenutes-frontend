import axios from "axios";

const API_URL = "http://localhost:5000";

export const loginUser = async (data) => {
  const res = await axios.post(`${API_URL}/users/login`, data);
  return res.data;
};

export const getUser = async () => {
  const res = await axios.get(`${API_URL}/users/`);
  return res.data;
};


