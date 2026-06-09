import { useNavigate, useLocation } from "react-router-dom";
import { Formik } from "formik";
import * as Yup from "yup";
import { useState } from "react";

import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid2";
import styled from "@mui/material/styles/styled";
import LoadingButton from "@mui/lab/LoadingButton";
import { Alert } from "@mui/material";

import useAuth from "app/hooks/useAuth";

// STYLED COMPONENTS
const FlexBox = styled(Box)(() => ({
  display: "flex"
}));

const ContentBox = styled("div")(() => ({
  height: "100%",
  padding: "32px",
  position: "relative",
  background: "rgba(0, 0, 0, 0.01)"
}));

const StyledRoot = styled("div")(() => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#1A2038",
  minHeight: "100vh",

  "& .card": {
    maxWidth: 800,
    minHeight: 400,
    margin: "1rem",
    display: "flex",
    borderRadius: 12,
    alignItems: "center"
  },

  ".img-wrapper": {
    height: "100%",
    minWidth: 320,
    display: "flex",
    padding: "2rem",
    alignItems: "center",
    justifyContent: "center"
  }
}));

const initialValues = {
  username: "",
  password: ""
};

const validationSchema = Yup.object().shape({
  username: Yup.string().required("Username is required!"),
  password: Yup.string().required("Password is required!")
});

export default function JwtLogin() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [loading, setLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState("");
  const [showError, setShowError] = useState(false);

  const from = location.state?.from || {
    pathname: "/"
  };

  const handleFormSubmit = async (values) => {
    setLoading(true);
    setShowError(false);

    try {
      await login(
        values.username,
        values.password
      );

      navigate(
        from.pathname + (from.search || ""),
        { replace: true }
      );
    } catch (error) {
      console.error(error);

      setShowError(true);

      setErrorInfo(
        error?.response?.data?.message ||
          "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <StyledRoot>
      <Card className="card">
        <Grid container>
          <Grid size={{ sm: 6, xs: 12 }}>
            <div className="img-wrapper">
              <img
                src="/assets/images/illustrations/dreamer.svg"
                width="100%"
                alt="login"
              />
            </div>
          </Grid>

          <Grid size={{ sm: 6, xs: 12 }}>
            <ContentBox>
              <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleFormSubmit}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleBlur,
                  handleSubmit
                }) => (
                  <form onSubmit={handleSubmit}>
                    <TextField
                      fullWidth
                      size="small"
                      name="username"
                      label="Username"
                      variant="outlined"
                      value={values.username}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      helperText={
                        touched.username &&
                        errors.username
                      }
                      error={Boolean(
                        touched.username &&
                          errors.username
                      )}
                      sx={{ mb: 3 }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      name="password"
                      type="password"
                      label="Password"
                      variant="outlined"
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      helperText={
                        touched.password &&
                        errors.password
                      }
                      error={Boolean(
                        touched.password &&
                          errors.password
                      )}
                      sx={{ mb: 2 }}
                    />

                    <LoadingButton
                      type="submit"
                      variant="contained"
                      color="primary"
                      loading={loading}
                      fullWidth
                    >
                      Login
                    </LoadingButton>

                    {showError && (
                      <Alert
                        severity="error"
                        sx={{ mt: 2 }}
                      >
                        {errorInfo}
                      </Alert>
                    )}
                  </form>
                )}
              </Formik>
            </ContentBox>
          </Grid>
        </Grid>
      </Card>
    </StyledRoot>
  );
}