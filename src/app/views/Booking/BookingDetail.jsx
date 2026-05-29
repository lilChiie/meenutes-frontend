import {
  Box,
  Button,
  Chip,
  Grid2,
  Typography,
  styled,
  useTheme,
  useMediaQuery,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Divider,
  Paper
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon,
  Schedule as ScheduleIcon,
  MeetingRoom as RoomIcon,
  Group as GroupIcon,
  Person as PersonIcon,
  Notes as NotesIcon,
  CheckCircle as CheckCircleIcon
} from "@mui/icons-material";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import { useNavigate, useSearchParams } from "react-router-dom";
import { errors, success } from "app/components/ToastNotification";
import { useMeetingDetail } from "app/hooks/useMeetingDetail";
import { deleteMeeting } from "@api";
import GroupsIcon from "@mui/icons-material/Groups";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: { margin: "16px" },
  "& .breadcrumb": {
    marginBottom: "30px",
    [theme.breakpoints.down("sm")]: { marginBottom: "16px" }
  }
}));

const DetailItem = ({ icon, label, value, sx = {} }) => (
  <Box sx={{ display: "flex", alignItems: "flex-start", mb: 3, ...sx }}>
    <Box sx={{ mr: 2, color: "text.secondary", mt: 0.5 }}>{icon}</Box>
    <Box sx={{ flex: 1 }}>
      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
        {label}
      </Typography>
      <Typography variant="body1" sx={{ wordBreak: "break-word" }}>
        {value || "-"}
      </Typography>
    </Box>
  </Box>
);

const ParticipantCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  marginBottom: theme.spacing(1.5),
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2),
  transition: "all 0.2s ease-in-out",
  border: `1px solid ${theme.palette.divider}`,
  "&:hover": {
    boxShadow: theme.shadows[4],
    transform: "translateY(-2px)",
    borderColor: theme.palette.primary.main
  }
}));

const MeetingDetail = () => {
  const [searchParams] = useSearchParams();
  const meetingId = searchParams.get("id");
  const navigate = useNavigate();
  const theme = useTheme();
  const queryClient = useQueryClient();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { data: meeting, isLoading, isError, error } = useMeetingDetail(meetingId);

  const formatDate = (dateString) => {
    if (!dateString) return "-";

    return dayjs(dateString, "YYYY-MM-DD HH:mm:ss").format("DD MMM YYYY, hh:mm A");
  };

  const getStatusColor = (statusId) => {
    switch (Number(statusId)) {
      case 1:
        return "primary";
      case 2:
        return "secondary";
      case 3:
        return "success";
      case 4:
        return "error";
      default:
        return "default";
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const getAvatarColor = (index) => {
    const colors = [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      theme.palette.success.main,
      theme.palette.info.main,
      theme.palette.warning.main,
      theme.palette.error.main
    ];
    return colors[index % colors.length];
  };

  const handleEdit = () => {
    if (!meetingId) {
      errors("Invalid meeting ID"); // Gunakan errors() dari ToastNotification
      return;
    }
    navigate(`/booking/add?id=${meetingId}`);
  };

  const handleStart = () => {
    if (!meetingId) {
      errors("Invalid meeting ID"); // Gunakan errors() dari ToastNotification
      return;
    }
    navigate(`/meeting/start?id=${meetingId}`);
  };

  const handleDeleteClick = () => {
    if (!meetingId) {
      errors("Invalid meeting ID"); // Gunakan errors() dari ToastNotification
      return;
    }
    setDeleteDialogOpen(true);
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
  };

  const handleConfirmDelete = async () => {
    setDeleteDialogOpen(false);
    try {
      await deleteMeeting(meetingId);
      success("Meeting deleted successfully"); // Gunakan success() dari ToastNotification
      queryClient.invalidateQueries(["meetings"]);
      navigate("/booking/list");
    } catch (err) {
      console.error("Delete failed:", err);
      errors("Failed to delete meeting"); // Gunakan errors() dari ToastNotification
    }
  };

  if (isLoading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
          <Typography>Loading meeting details...</Typography>
        </Box>
      </Container>
    );
  }

  if (isError || !meeting) {
    return (
      <Container>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="60vh"
          flexDirection="column"
        >
          <Typography color="error" gutterBottom>
            {isError ? `Error: ${error?.message || "Failed to load meeting"}` : "Meeting not found"}
          </Typography>
          <Button
            variant="contained"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/booking/list")}
            sx={{ mt: 2 }}
          >
            Back to Meetings
          </Button>
        </Box>
      </Container>
    );
  }

  const attendanceCount = meeting.attendances?.length || 0;
  const maxAttendees = meeting.max_attendees;

  return (
    <Container>
      <Box className="breadcrumb">
        <Breadcrumb
          routeSegments={[
            { name: "Management", path: "/management" },
            { name: "Meetings", path: "/management/meetings" },
            { name: "Meeting Details" }
          ]}
        />
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 3,
          flexWrap: "wrap",
          gap: 2
        }}
      >
        <Box>
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}
          >
            {meeting.meeting_title || "Untitled Meeting"}
            <Chip
              label={meeting.status_name || "Unknown Status"}
              color={getStatusColor(meeting.status_id)}
              size="medium"
            />
          </Typography>
          {meeting.meeting_purpose && (
            <Typography
              variant="subtitle1"
              color="text.secondary"
              sx={{ maxWidth: "800px", mt: 1 }}
            >
              {meeting.meeting_purpose}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/booking/list")}
          >
            Back
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<GroupsIcon />}
            onClick={handleStart}
          >
            Start Meeting
          </Button>
          <Button variant="contained" startIcon={<EditIcon />} onClick={handleEdit}>
            Edit
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDeleteClick}
          >
            Delete
          </Button>
        </Box>
      </Box>
      <Grid2 container spacing={3}>
        <Grid2 size={12}>
          <MainCard>
            <Grid2 container spacing={4}>
              <Grid2 size={{ xs: 12, md: 6 }}>
                <DetailItem
                  icon={<CalendarIcon color="primary" />}
                  label="Start Date & Time"
                  value={formatDate(meeting.start_date_time)}
                />

                <DetailItem
                  icon={<ScheduleIcon color="primary" />}
                  label="End Date & Time"
                  value={formatDate(meeting.end_date_time)}
                />

                <DetailItem
                  icon={<RoomIcon color="primary" />}
                  label="Room"
                  value={
                    meeting.room_name ? (
                      <>
                        {meeting.room_name}
                        {meeting.location && (
                          <span style={{ color: "#666", marginLeft: 4 }}>({meeting.location})</span>
                        )}
                      </>
                    ) : (
                      "No room assigned"
                    )
                  }
                />
              </Grid2>

              <Grid2 size={{ xs: 12, md: 6 }}>
                <Box sx={{ display: "flex", alignItems: "flex-start", mb: 3 }}>
                  <Box sx={{ mr: 2, color: "text.secondary", mt: 0.5 }}>
                    <PersonIcon color="primary" />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Meeting Author
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
                      {meeting.author_name}
                    </Box>
                  </Box>
                </Box>

                {meeting.meeting_notes && (
                  <DetailItem
                    icon={<NotesIcon color="primary" />}
                    label="Meeting Notes"
                    value={meeting.meeting_notes}
                  />
                )}

                <DetailItem
                  icon={<GroupIcon color="primary" />}
                  label="Max Attendees"
                  value={meeting.max_attendees != null ? String(meeting.max_attendees) : "No limit"}
                />
              </Grid2>
            </Grid2>
          </MainCard>
        </Grid2>

        <Grid2 size={12}>
          <MainCard>
            <Box
              sx={{
                mb: 3,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="h6" component="h2">
                  Participants
                </Typography>
                <Chip
                  label={`${attendanceCount} ${attendanceCount === 1 ? "Person" : "People"}`}
                  color="primary"
                  size="small"
                  variant="outlined"
                />
              </Box>
              {maxAttendees && (
                <Typography variant="body2" color="text.secondary">
                  {attendanceCount} / {maxAttendees} registered
                </Typography>
              )}
            </Box>

            <Divider sx={{ mb: 2 }} />

            {meeting.attendances && meeting.attendances.length > 0 ? (
              <Box>
                {meeting.attendances.map((attendance, index) => (
                  <ParticipantCard key={attendance.attendance_id} elevation={0}>
                    <Avatar
                      sx={{
                        bgcolor: getAvatarColor(index),
                        width: 48,
                        height: 48,
                        fontSize: "1.1rem",
                        fontWeight: 600
                      }}
                    >
                      {getInitials(attendance.attendee_name)}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 500,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap"
                        }}
                      >
                        {attendance.attendee_name}
                      </Typography>
                      {attendance.employee_code && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                          }}
                        >
                          Employee Code: {attendance.employee_code}
                        </Typography>
                      )}
                    </Box>
                    <CheckCircleIcon color="success" sx={{ fontSize: 20 }} />
                  </ParticipantCard>
                ))}
              </Box>
            ) : (
              <Box
                sx={{
                  textAlign: "center",
                  py: 6,
                  px: 2,
                  bgcolor: "background.default",
                  borderRadius: 1
                }}
              >
                <GroupIcon sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No Participants Yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No one has registered for this meeting yet
                </Typography>
              </Box>
            )}
          </MainCard>
        </Grid2>
      </Grid2>
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
        aria-labelledby="delete-dialog-title"
      >
        <DialogTitle id="delete-dialog-title">Delete Meeting</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this meeting? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} color="primary">
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MeetingDetail;
