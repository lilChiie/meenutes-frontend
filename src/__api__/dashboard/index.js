import axios from "axios";

const BASE_URL = "http://localhost:5000/dashboard";

export const getDashboardSummary = async () => {
  const response = await axios.get(`${BASE_URL}/summary`);
  return response.data;
};

export const getDashboardMonthlyActivity = async () => {
  const response = await axios.get(`${BASE_URL}/monthly-activity`);
  return response.data;
};