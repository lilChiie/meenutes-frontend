import axios from "axios";

const API_URL = "http://localhost:5000";

export const RegisterUser = async (data) => {
  const res = await axios.post(`${API_URL}/auth/register`, data);
  return res.data;
};

export const loginUser = async (data) => {
  const res = await axios.post(`${API_URL}/auth/login`, data);
  return res.data;
};

export const getUser = async () => {
  const res = await axios.get(`${API_URL}/auth/`);
  return res.data;
};

export const updateUser = async (nik, payload) => {
  const res = await axios.put(`${API_URL}/auth/${nik}`, payload);
  return res.data;
};

export const createUser = async (data) => {
  const res = await axios.post(`${API_URL}/auth/`, data);
  return res.data;
};

export const deleteUser = async (id) => {
  const res = await axios.delete(`${API_URL}/auth/${id}`);
  return res.data;
};

export const validateNIK = async (nik) => {
  const response = await axios.get(`${API_URL}/auth/validate-nik/${id}`);
  return response.data;
};
