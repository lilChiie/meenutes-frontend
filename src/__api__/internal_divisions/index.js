import axios from "axios";

const API_URL = "http://localhost:5000";

// ==================== INTERNAL DIVISIONS ====================

export const getInternalDivisions = async () => {
  const res = await axios.get(
    `${API_URL}/internal-divisions/`
  );

  return res.data;
};

export const getInternalDivisionById = async (
  id
) => {
  const res = await axios.get(
    `${API_URL}/internal-divisions/${id}`
  );

  return res.data;
};

export const getInternalDivisionsByUser = async (
  userId
) => {
  const res = await axios.get(
    `${API_URL}/internal-divisions/user/${userId}`
  );

  return res.data;
};

export const createInternalDivision = async (
  data
) => {
  const res = await axios.post(
    `${API_URL}/internal-divisions/`,
    data
  );

  return res.data;
};

export const updateInternalDivision = async (
  id,
  data
) => {
  const res = await axios.put(
    `${API_URL}/internal-divisions/${id}`,
    data
  );

  return res.data;
};

export const deleteInternalDivision = async (
  id
) => {
  const res = await axios.delete(
    `${API_URL}/internal-divisions/${id}`
  );

  return res.data;
};