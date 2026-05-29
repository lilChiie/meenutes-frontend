import { LoadingButton } from "@mui/lab";
import { Alert, Card, Grid, TextField, Typography } from "@mui/material";
import { Box, styled } from "@mui/material";
import { Formik } from "formik";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import brand from "../../../components/icons/icon.svg";

// 🔥 import API register
import { RegisterUser } from "@api";

const FlexBox = styled(Box)(() => ({ display: "flex", alignItems: "center" }));
const JustifyBox = styled(FlexBox)(() => ({ justifyContent: "center" }));
const ContentBox = styled(Box)(() => ({
  padding: "32px",
  position: "relative",
  background: "rgba(0, 0, 0, 0.01)",
  justifyContent: "center"
}));
const JWTRoot = styled(JustifyBox)(() => ({
  background: "#1A2038",
  minHeight: "100% !important",
  "& .card": {
    maxWidth: 800,
    minHeight: 400,
    margin: "1rem",
    display: "flex",
    borderRadius: 12,
    alignItems: "center"
  }
}));

// initial form values
const initialValues = {
  username: "",
  password: "",
  employee_code: ""
};

// yup validation
const validationSchema = Yup.object().shape({
  username: Yup.string().required("Username is required!"),
  password: Yup.string().required("Password is required!"),
  employee_code: Yup.string().required("Employee Code (NIK) is required!")
});

const JwtRegister = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorinfo, setErrorinfo] = useState("");
  const [errorshow, setErrorshow] = useState("hidden");

  const handleFormSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await RegisterUser({
        username: values.username,
        password: values.password,
        employee_code: values.employee_code
      });

      // tampilkan pesan sukses (opsional) lalu redirect ke login
      alert(res.msg);
      navigate("/login");
    } catch (e) {
      setErrorshow("visible");
      if (e.response?.data?.msg) {
        setErrorinfo(e.response.data.msg);
      } else {
        setErrorinfo("Something went wrong, please try again");
      }
      setLoading(false);
    }
  };

  return (
    <JWTRoot>
      <Card className="card">
        <Grid container>
          <Grid item sm={6} xs={12}>
            <JustifyBox p={4} height="100%" sx={{ minWidth: 320 }}>
              <Box display={"row"} textAlign={"center"}>
                <Typography variant="h6">
                  <strong>Meenutes</strong>
                </Typography>
                <img src={brand} width="100%" alt="" />
              </Box>
            </JustifyBox>
          </Grid>

          <Grid item sm={6} xs={12} display="flex" alignItems="center" justifyContent="center">
            <ContentBox>
              <Formik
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
                      name="username"
                      label="Username"
                      variant="outlined"
                      onBlur={handleBlur}
                      value={values.username}
                      onChange={handleChange}
                      helperText={touched.username && errors.username}
                      error={Boolean(errors.username && touched.username)}
                      sx={{ mb: 3 }}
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
                      sx={{ mb: 3 }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      name="employee_code"
                      type="text"
                      label="Employee Code (NIK)"
                      variant="outlined"
                      onBlur={handleBlur}
                      value={values.employee_code}
                      onChange={handleChange}
                      helperText={touched.employee_code && errors.employee_code}
                      error={Boolean(errors.employee_code && touched.employee_code)}
                      sx={{ mb: 1.5 }}
                    />

                    <LoadingButton
                      type="submit"
                      color="primary"
                      loading={loading}
                      variant="contained"
                      sx={{ my: 2 }}
                    >
                      Register
                    </LoadingButton>

                    <Alert severity="error" sx={{ visibility: errorshow }}>
                      {errorinfo}
                    </Alert>
                  </form>
                )}
              </Formik>
            </ContentBox>
          </Grid>
        </Grid>
      </Card>
    </JWTRoot>
  );
};

export default JwtRegister;
