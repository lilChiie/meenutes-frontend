import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { styled } from "@mui/material/styles";
import { addResetPassword } from "/src/api";
import { useMutation } from "@tanstack/react-query";
import { LoadingButton } from "@mui/lab";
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

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const handleFormSubmit = (e) => {
    e.preventDefault();
    saveData.mutate(email);
  };

  const saveData = useMutation({
    mutationFn: addResetPassword,
    onSuccess: async () => {
      success("Please check your email to get reset password URL");
    },
    onError: async (error) => {
      console.log(error);
      errors("Something went wrong !!!");
    }
  });

  return (
    <StyledRoot>
      <Card className="card">
        <div className="img-wrapper">
          <img width="300" src="/assets/images/icon.svg" alt="Illustration" />
        </div>

        <ContentBox>
          <form onSubmit={handleFormSubmit}>
            <TextField
              type="email"
              name="email"
              size="small"
              label="Email"
              value={email}
              variant="outlined"
              onChange={(e) => setEmail(e.target.value)}
              sx={{ mb: 3, width: "100%" }}
            />

            <LoadingButton
              loading={saveData.isPending}
              fullWidth
              variant="contained"
              color="primary"
              type="submit"
            >
              Reset Password
            </LoadingButton>

            <Button
              fullWidth
              color="primary"
              variant="outlined"
              onClick={() => navigate(-1)}
              sx={{ mt: 2 }}
            >
              Go Back
            </Button>
          </form>
        </ContentBox>
      </Card>
    </StyledRoot>
  );
}
