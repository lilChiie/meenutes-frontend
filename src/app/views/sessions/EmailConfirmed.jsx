import React from "react";
import { Box, Typography, Button } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useNavigate } from "react-router-dom";

const EmailConfirmed = () => {
  const nav = useNavigate();
  const handleReturnToLogin = () => {
    nav("/");
  };

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        backgroundColor: "#edf2f4", // Optional background color
        textAlign: "center",
        padding: 2
      }}
    >
      <CheckCircleOutlineIcon sx={{ fontSize: 80, color: "#4caf50", mb: 2 }} />
      <Typography variant="h4" sx={{ mb: 1 }}>
        Email Confirmed!
      </Typography>
      <Typography variant="body1" sx={{ mb: 4 }}>
        Your email has been successfully confirmed. You can now log in.
      </Typography>
      <Button variant="contained" color="primary" onClick={handleReturnToLogin}>
        Return to Login
      </Button>
    </Box>
  );
};

export default EmailConfirmed;
