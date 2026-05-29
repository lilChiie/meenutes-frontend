import axios from "axios";

const API_URL = "http://localhost:5000";

export const getEmployees = async (search) => {
  const res = await axios.get(`${API_URL}/employees/`, {
    params: { q: search }
  });
  return res.data;
};
