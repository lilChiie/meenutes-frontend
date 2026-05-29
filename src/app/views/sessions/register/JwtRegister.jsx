import { NavLink, useNavigate } from "react-router-dom";
import { Formik } from "formik";
import * as Yup from "yup";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid2";
import Checkbox from "@mui/material/Checkbox";
import TextField from "@mui/material/TextField";
import styled from "@mui/material/styles/styled";
import useTheme from "@mui/material/styles/useTheme";
import LoadingButton from "@mui/lab/LoadingButton";
import { toast } from "react-toastify";
import { Paragraph } from "app/components/Typography";
import { RegisterUser } from "@api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { errors, success } from "app/components/ToastNotification";

const JWTRegister = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  minHeight: "100vh",
  background: "#1A2038",
  padding: theme.spacing(2)
}));

const ContentBox = styled("div")(() => ({
  height: "100%",
  padding: "32px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
}));

const initialValues = {
  nik: "",
  email: "",
  password: "",
  user_id: "",
  remember: true
};

const validationSchema = Yup.object().shape({
  nik: Yup.string()
    .min(1, "NIK is required!")
    .max(6, "NIK must be maximum 6 characters")
    .required("NIK is required!"),
  user_id: Yup.string()
    .min(1, "User ID is required!")
    .max(20, "User ID must be maximum 20 characters")
    .required("User ID is required!"),
  email: Yup.string()
    .email("Invalid Email address")
    .max(50, "Email must be maximum 50 characters")
    .required("Email is required!")
});

export default function JwtRegister() {
  const theme = useTheme();
  const navigate = useNavigate();
  const formikRef = useRef(null);

  const handleFormSubmit = (values) => {
    saveData.mutate(values);
  };

  const saveData = useMutation({
    mutationFn: RegisterUser,
    onSuccess: async (response) => {
      // Cek apakah response mengandung pesan sukses dari SP
      const successMsg = response?.data?.msg || response?.msg || "✅ User berhasil didaftarkan.";
      success(successMsg);

      // Navigate ke login page setelah berhasil
      setTimeout(() => {
        navigate("/session/signin");
      }, 1500);
    },
    onError: async (error) => {
      console.error("Registration error:", error);

      // Handle berbagai tipe error dari backend/SP
      let errorMessage = "Terjadi kesalahan saat registrasi";

      if (error.response) {
        // Error dari response backend
        const errorData = error.response.data;

        // Ambil pesan error dari berbagai format response
        if (typeof errorData === "string") {
          errorMessage = errorData;
        } else if (errorData.msg) {
          errorMessage = errorData.msg;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }

        // Tangani error spesifik dari SP
        if (errorMessage.includes("sudah terdaftar")) {
          errorMessage = "❌ User dengan NIK atau User ID ini sudah terdaftar.";
        } else if (errorMessage.includes("Tidak ditemukan data karyawan")) {
          errorMessage = "⚠️ NIK tidak ditemukan. Pastikan NIK terdaftar di sistem.";
        } else if (errorMessage.includes("wajib diisi")) {
          errorMessage = "⚠️ NIK, User ID, Email, dan Password wajib diisi.";
        }
      } else if (error.request) {
        // Request dibuat tapi tidak ada response
        errorMessage = "❌ Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
      } else {
        // Error lainnya
        errorMessage = error.message || "❌ Terjadi kesalahan yang tidak diketahui.";
      }

      // Tampilkan error menggunakan toast notification
      errors(errorMessage);
    }
  });

  const queryClient = useQueryClient();

  return (
    <JWTRegister>
      <Card
        sx={{
          maxWidth: 800,
          width: "100%",
          margin: "auto"
        }}
      >
        <Grid container>
          <Grid size={{ md: 6, xs: 12 }}>
            <ContentBox>
              <img
                width="100%"
                alt="Register"
                src="/assets/images/illustrations/posting_photo.svg"
              />
            </ContentBox>
          </Grid>

          <Grid size={{ md: 6, xs: 12 }}>
            <Box p={4} height="100%">
              <Formik
                innerRef={formikRef}
                onSubmit={handleFormSubmit}
                initialValues={initialValues}
                validationSchema={validationSchema}
              >
                {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
                  <form onSubmit={handleSubmit}>
                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      name="nik"
                      label="NIK (Employee Code)"
                      variant="outlined"
                      onBlur={(e) => {
                        handleBlur(e);
                      }}
                      value={values.nik}
                      onChange={handleChange}
                      helperText={touched.nik && errors.nik}
                      error={Boolean(errors.nik && touched.nik)}
                      sx={{ mb: 3 }}
                      inputProps={{ maxLength: 6 }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      type="email"
                      name="email"
                      label="Email"
                      variant="outlined"
                      onBlur={handleBlur}
                      value={values.email}
                      onChange={handleChange}
                      helperText={touched.email && errors.email}
                      error={Boolean(errors.email && touched.email)}
                      sx={{ mb: 3 }}
                      inputProps={{ maxLength: 50 }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      type="text"
                      name="user_id"
                      label="User ID"
                      variant="outlined"
                      onBlur={handleBlur}
                      value={values.user_id}
                      onChange={handleChange}
                      helperText={touched.user_id && errors.user_id}
                      error={Boolean(errors.user_id && touched.user_id)}
                      sx={{ mb: 3 }}
                      inputProps={{ maxLength: 20 }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      name="password"
                      type="password"
                      label="Password"
                      variant="outlined"
                      onBlur={handleBlur}
                      value={values.password}
                      onChange={handleChange}
                      helperText={touched.password && errors.password}
                      error={Boolean(errors.password && touched.password)}
                      sx={{ mb: 2 }}
                      inputProps={{ maxLength: 100 }}
                    />

                    <LoadingButton
                      type="submit"
                      color="primary"
                      variant="contained"
                      loading={saveData.isPending}
                      sx={{ mb: 2, mt: 2 }}
                      fullWidth
                    >
                      Register
                    </LoadingButton>

                    <Paragraph>
                      Already have an account?
                      <NavLink
                        to="/session/signin"
                        style={{ color: theme.palette.primary.main, marginLeft: 5 }}
                      >
                        Login
                      </NavLink>
                    </Paragraph>
                  </form>
                )}
              </Formik>
            </Box>
          </Grid>
        </Grid>
      </Card>
    </JWTRegister>
  );
}
