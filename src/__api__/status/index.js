import axios from "axios";

const API_URL = "http://localhost:5000";

export const getStatus = async () => {
  const res = await axios.get(`${API_URL}/status/`);
  return res.data;
};
