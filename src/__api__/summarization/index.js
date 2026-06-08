import axios from "axios";

const API_URL = "http://localhost:5000";


export const getSummary = async (payload) => {
  const res = await axios.post(`${API_URL}/summarization/api/summarize`, payload);
  return res.data;
};


