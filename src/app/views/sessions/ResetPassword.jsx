import { useNavigate, useSearchParams } from "react-router-dom";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { styled } from "@mui/material/styles";
import { useMutation } from "@tanstack/react-query";
import { LoadingButton } from "@mui/lab";
import { updChangePassword } from "/src/api";
import * as Yup from "yup";
import { Formik } from "formik";
import { errors, success } from "app/components/ToastNotification";

// STYLED COMPONENTS
const StyledRoot = styled("div")(() => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#1A2038",
  minHeight: "100vh !important",
  "& .card": {
    maxWidth: 800,
    margin: "1rem",
    borderRadius: 12
  },
  ".img-wrapper": {
    display: "flex",
    padding: "2rem",
    alignItems: "center",
    justifyContent: "center"
  }
}));

const ContentBox = styled("div")(({ theme }) => ({
  padding: 32,
  background: theme.palette.background.default
}));

const initialValues = {
  password: "",
  confirm_password: ""
};

const validationSchema = Yup.object().shape({
  password: Yup.string()
    .min(6, "Password must be 6 character length")
    .required("Password is required!"),
  confirm_password: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm password is required!")
});

export default function ResetPassword() {
  const navigate = useNavigate();
  let [searchParams] = useSearchParams();
  let token = searchParams.get("token");
  const handleFormSubmit = (values) => {
    values.token = token;
    saveData.mutate(values);
  };

  const saveData = useMutation({
    mutationFn: updChangePassword,
    onSuccess: async () => {
      success("Password succesfully updated");
    },
    onError: async (error) => {
      console.log(error);
      errors("Something went wrong !!!");
    }
  });

  return (
    <StyledRoot>
      <Card className="card">
        <ContentBox>
          <Formik
            onSubmit={handleFormSubmit}
            initialValues={initialValues}
            validationSchema={validationSchema}
          >
            {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
              <form onSubmit={handleSubmit}>
                <TextField
                  type="password"
                  name="password"
                  size="small"
                  label="Password"
                  variant="outlined"
                  onBlur={handleBlur}
                  value={values.password}
                  onChange={handleChange}
                  helperText={touched.password && errors.password}
                  error={Boolean(errors.password && touched.password)}
                  sx={{ mb: 3, width: "100%" }}
                />

                <TextField
                  type="password"
                  name="confirm_password"
                  size="small"
                  label="Confirm Password"
                  variant="outlined"
                  onBlur={handleBlur}
                  value={values.confirm_password}
                  onChange={handleChange}
                  helperText={touched.confirm_password && errors.confirm_password}
                  error={Boolean(errors.confirm_password && touched.confirm_password)}
                  sx={{ mb: 3, width: "100%" }}
                />

                <LoadingButton
                  loading={saveData.isPending}
                  fullWidth
                  variant="contained"
                  color="primary"
                  type="submit"
                >
                  Update Password
                </LoadingButton>

                <Button
                  fullWidth
                  color="primary"
                  variant="outlined"
                  onClick={() => navigate("/")}
                  sx={{ mt: 2 }}
                >
                  Go Back
                </Button>
              </form>
            )}
          </Formik>
        </ContentBox>
      </Card>
    </StyledRoot>
  );
}
