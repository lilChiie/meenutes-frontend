import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  FormControl,
  FormHelperText,
  Grid2,
  InputLabel,
  MenuItem,
  Select,
  styled,
  TextField,
  Typography,
  Paper,
  Chip,
  Autocomplete
} from "@mui/material";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LoadingButton } from "@mui/lab";
import DeleteIcon from "@mui/icons-material/Delete";
import { useFormik } from "formik";
import * as Yup from "yup";
import dayjs from "dayjs";
import { useMutation } from "@tanstack/react-query";

import { Breadcrumb } from "app/components";
import { errors, success } from "app/components/ToastNotification";
import useAuth from "app/hooks/useAuth";
import { useEmployees } from "app/hooks/useEmployees";
import { useMeetingDetail } from "app/hooks/useMeetingDetail";
import { useMeetingRooms } from "app/hooks/useMeetingRooms";
import { useStatus } from "app/hooks/useStatus";
import { createMeeting, updateMeeting } from "@api";

// Styled Components
const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: {
    margin: "16px",
    padding: "0 8px"
  },
  "& .breadcrumb": {
    marginBottom: "30px",
    [theme.breakpoints.down("sm")]: { marginBottom: "16px" }
  }
}));

const FormSection = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  marginBottom: theme.spacing(3),
  [theme.breakpoints.down("sm")]: {
    padding: theme.spacing(2),
    marginBottom: theme.spacing(2)
  }
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  color: theme.palette.primary.main,
  fontWeight: 600,
  [theme.breakpoints.down("sm")]: {
    fontSize: "1.1rem",
    marginBottom: theme.spacing(1.5)
  }
}));

// Helper Functions
const formatAttendees = (attendances) => {
  if (!attendances) return [];

  return attendances.map((attendee) => ({
    employee_id: attendee.employee_id || null,
    attendee_name:
      attendee.attendee_name ||
      attendee.name ||
      `${attendee.first_name || ""} ${attendee.last_name || ""}`.trim(),
    attendee_email: attendee.attendee_email || attendee.email || null,
    is_guest: attendee.is_guest !== undefined ? attendee.is_guest : attendee.employee_id ? 0 : 1,
    attendance_id: attendee.attendance_id || null,
    employee_code: attendee.employee_code || null
  }));
};

const createPayload = (values, user) => ({
  meeting_title: values.meeting_title,
  meeting_purpose: values.meeting_purpose || null,
  start_date_time: values.start_date_time,
  end_date_time: values.end_date_time,
  room_id: parseInt(values.room_id),
  author_employee_id: values.author_employee_id?.toString() || user?.userid?.toString(),
  max_attendees: values.max_attendees ? parseInt(values.max_attendees) : null,
  meeting_notes: values.meeting_notes || null,
  status_id: values.status_id ? parseInt(values.status_id) : null,
  created_by: user?.userid || 1,
  updated_by: user?.userid || 1,
  attendees: values.attendees.map((attendee) => ({
    employee_id: attendee.employee_id || null,
    attendee_name: attendee.attendee_name,
    attendee_email: attendee.attendee_email || null,
    is_guest: attendee.is_guest
  }))
});

const MeetingBookingForm = () => {
  // Router and Auth
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const navigate = useNavigate();
  const { user } = useAuth();

  // Local State
  const [search, setSearch] = useState("");
  const [guest, setGuest] = useState({ name: "", email: "" });
  const isInitialized = useRef(false);

  // Data Fetching
  const { data: meetingRooms, isLoading: isRoomsLoading } = useMeetingRooms();
  const { data: employees = [], isLoading: isEmployeesLoading } = useEmployees(search);
  const { data: statusOptions = [], isLoading: isStatusLoading } = useStatus();

  const isEditMode = Boolean(id);
  const { data: meetingData, isLoading: isEditLoading, error: editError } = useMeetingDetail(id);

  // Validation Schema
  const validationSchema = Yup.object().shape({
    meeting_title: Yup.string().required("Meeting title is required"),
    meeting_purpose: Yup.string().nullable(),
    room_id: Yup.string().required("Room is required"),
    start_date_time: Yup.date().required("Start date is required"),
    end_date_time: Yup.date()
      .min(Yup.ref("start_date_time"), "End time must be after start time")
      .required("End date is required"),
    meeting_notes: Yup.string().nullable(),
    max_attendees: Yup.number()
      .nullable()
      .min(1, "Must be at least 1")
      .test("capacity-check", "Cannot exceed room capacity", function (value) {
        if (!this.parent.room_id || !meetingRooms || !value) return true;
        const selectedRoom = meetingRooms.find(
          (room) => room.room_id.toString() === this.parent.room_id
        );
        const roomCapacity = selectedRoom?.capacity;
        if (!roomCapacity) return true;
        return value <= roomCapacity;
      }),
    author_employee_id: Yup.string().required("Meeting Author is required"),
    status_id: Yup.string().nullable()
  });

  // Form Configuration
  const formik = useFormik({
    initialValues: {
      meeting_title: "",
      meeting_purpose: "",
      room_id: "",
      start_date_time: dayjs().add(1, "day").format("YYYY-MM-DD HH:mm:ss"),
      end_date_time: dayjs().add(1, "day").add(1, "hour").format("YYYY-MM-DD HH:mm:ss"),
      meeting_notes: "",
      max_attendees: "",
      author_employee_id: user?.userid || 1,
      status_id: "",
      attendees: []
    },
    validationSchema,
    onSubmit: async (values) => {
      if (values.attendees.length === 0) {
        errors("Please add at least one attendee");
        return;
      }

      const selectedRoomCapacity = getSelectedRoomCapacity();
      if (selectedRoomCapacity && values.attendees.length > selectedRoomCapacity) {
        errors(
          `Number of attendees (${values.attendees.length}) exceeds room capacity (${selectedRoomCapacity})`
        );
        return;
      }

      const payload = createPayload(values, user);

      if (id) {
        updateMeetingMutation.mutate({ id, payload });
      } else {
        createMeetingMutation.mutate(payload);
      }
    }
  });

  // Helper function to get room capacity
  const getSelectedRoomCapacity = () => {
    if (!formik.values.room_id || !meetingRooms) return null;
    const selectedRoom = meetingRooms.find(
      (room) => room.room_id.toString() === formik.values.room_id
    );
    return selectedRoom?.capacity || null;
  };

  // Mutations
  const createMeetingMutation = useMutation({
    mutationFn: createMeeting,
    onSuccess: (data) => {
      success("Meeting booked successfully");
      navigate(`/meeting/detail?id=${data.id}`);
    },
    onError: (error) => {
      errors(error.response?.data?.error || "Failed to book meeting");
    }
  });

  const updateMeetingMutation = useMutation({
    mutationFn: updateMeeting,
    onSuccess: (data) => {
      success("Meeting updated successfully");
      navigate(`/meeting/detail?id=${data.id || id}`);
    },
    onError: (error) => {
      errors(error.response?.data?.error || "Failed to update meeting");
    }
  });

  // Populate form when editing - FIXED to prevent infinite loops
  useEffect(() => {
    if (meetingData && id && !isInitialized.current) {
      const formattedAttendees = formatAttendees(meetingData.attendances);

      formik.setValues({
        meeting_title: meetingData.meeting_title || "",
        meeting_purpose: meetingData.meeting_purpose || "",
        room_id: meetingData.room_id ? meetingData.room_id.toString() : "",
        start_date_time: meetingData.start_date_time
          ? dayjs(meetingData.start_date_time, "YYYY-MM-DD HH:mm:ss").format("YYYY-MM-DD HH:mm:ss")
          : dayjs().format("YYYY-MM-DD HH:mm:ss"),

        end_date_time: meetingData.end_date_time
          ? dayjs(meetingData.end_date_time, "YYYY-MM-DD HH:mm:ss").format("YYYY-MM-DD HH:mm:ss")
          : dayjs().format("YYYY-MM-DD HH:mm:ss"),

        meeting_notes: meetingData.meeting_notes || "",
        max_attendees: meetingData.max_attendees || "",
        author_employee_id: meetingData.author_employee_id || user?.userid || 1,
        status_id: meetingData.status_id ? meetingData.status_id.toString() : "",
        attendees: formattedAttendees
      });

      isInitialized.current = true;
    }
  }, [meetingData, id, user?.userid]); // Removed formik from dependencies

  // Event Handlers
  const handleRoomChange = (event) => {
    const selectedRoomId = event.target.value;
    formik.setFieldValue("room_id", selectedRoomId);

    if (selectedRoomId && meetingRooms) {
      const selectedRoom = meetingRooms.find((room) => room.room_id.toString() === selectedRoomId);
      if (selectedRoom) {
        formik.setFieldValue("max_attendees", selectedRoom.capacity);
      }
    } else {
      formik.setFieldValue("max_attendees", "");
    }
  };

  const handleAddGuest = () => {
    if (!guest.name.trim()) {
      errors("Guest name is required");
      return;
    }

    const roomCapacity = getSelectedRoomCapacity();
    if (roomCapacity && formik.values.attendees.length >= roomCapacity) {
      errors(`Cannot add more attendees. Room capacity is ${roomCapacity}`);
      return;
    }

    const existingGuest = formik.values.attendees.find(
      (attendee) =>
        attendee.is_guest === 1 && attendee.attendee_name.toLowerCase() === guest.name.toLowerCase()
    );

    if (existingGuest) {
      errors("Guest already added");
      return;
    }

    formik.setFieldValue("attendees", [
      ...formik.values.attendees,
      {
        employee_id: null,
        attendee_name: guest.name.trim(),
        attendee_email: guest.email.trim() || null,
        is_guest: 1
      }
    ]);
    setGuest({ name: "", email: "" });
    success("Guest added successfully");
  };

  const handleRemoveAttendee = (indexToRemove) => {
    const updatedAttendees = formik.values.attendees.filter((_, index) => index !== indexToRemove);
    formik.setFieldValue("attendees", updatedAttendees);
  };

  const handleEmployeeChange = (_, newValue, reason, details) => {
    const current = [...formik.values.attendees];
    const guests = current.filter((a) => a.is_guest === 1);
    const selectedRoomCapacity = getSelectedRoomCapacity();

    if (reason === "selectOption" && details?.option) {
      const emp = details.option;
      const employeeName = `${emp.first_name} ${emp.last_name}`;

      // Check for duplicates
      const alreadyExists = current.some(
        (a) =>
          (a.employee_id && a.employee_id === emp.employee_id) ||
          (a.attendee_name && a.attendee_name.toLowerCase() === employeeName.toLowerCase())
      );

      if (alreadyExists) {
        errors(`"${employeeName}" is already added. You cannot add the same person twice.`);
        return;
      }

      // Check room capacity
      if (selectedRoomCapacity && current.length >= selectedRoomCapacity) {
        errors(`Cannot add more attendees. Room capacity is ${selectedRoomCapacity}`);
        return;
      }

      current.push({
        attendee_name: employeeName,
        attendee_email: emp.email,
        employee_id: emp.employee_id,
        employee_code: emp.employee_code,
        is_guest: 0
      });
    } else if (reason === "removeOption" && details?.option) {
      const indexToRemove = current.findIndex(
        (a) => a.employee_id === details.option.employee_id && a.is_guest === 0
      );
      if (indexToRemove !== -1) {
        current.splice(indexToRemove, 1);
      }
    } else if (reason === "clear") {
      formik.setFieldValue("attendees", guests);
      return;
    }

    formik.setFieldValue("attendees", current);
  };

  const handleCancel = () => navigate(-1);

  // Loading and Error States
  if (isEditMode && isEditLoading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
          <Typography>Loading meeting data...</Typography>
        </Box>
      </Container>
    );
  }

  if (isEditMode && editError) {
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
            Error loading meeting: {editError.message}
          </Typography>
          <Button variant="contained" onClick={() => navigate("/booking/list")} sx={{ mt: 2 }}>
            Back to Meetings
          </Button>
        </Box>
      </Container>
    );
  }

  const selectedRoomCapacity = getSelectedRoomCapacity();

  return (
    <Container>
      <Box className="breadcrumb">
        <Breadcrumb
          routeSegments={[{ name: "Meetings" }, { name: id ? "Edit Meeting" : "Book Meeting" }]}
        />
      </Box>

      <Card sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
          {id ? "Edit Meeting" : "Book New Meeting"}
        </Typography>

        <form onSubmit={formik.handleSubmit}>
          {/* Meeting Details Section */}
          <FormSection elevation={1}>
            <SectionTitle variant="h6">Meeting Details</SectionTitle>
            <Grid2 container spacing={3}>
              <Grid2 size={{ xs: 12 }}>
                <TextField
                  required
                  fullWidth
                  name="meeting_title"
                  label="Meeting Title"
                  value={formik.values.meeting_title}
                  onChange={formik.handleChange}
                  error={formik.touched.meeting_title && Boolean(formik.errors.meeting_title)}
                  helperText={formik.touched.meeting_title && formik.errors.meeting_title}
                />
              </Grid2>

              <Grid2 size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  name="meeting_purpose"
                  label="Purpose"
                  value={formik.values.meeting_purpose}
                  onChange={formik.handleChange}
                  error={formik.touched.meeting_purpose && Boolean(formik.errors.meeting_purpose)}
                  helperText={formik.touched.meeting_purpose && formik.errors.meeting_purpose}
                />
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField
                  required
                  fullWidth
                  name="author_employee_id"
                  label="Meeting Author"
                  value={user?.username || "Unknown User"}
                  InputProps={{ readOnly: true }}
                  disabled
                  error={
                    formik.touched.author_employee_id && Boolean(formik.errors.author_employee_id)
                  }
                  helperText={formik.touched.author_employee_id && formik.errors.author_employee_id}
                />
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel>Meeting Room</InputLabel>
                  <Select
                    name="room_id"
                    value={formik.values.room_id}
                    onChange={handleRoomChange}
                    label="Meeting Room"
                    error={formik.touched.room_id && Boolean(formik.errors.room_id)}
                  >
                    {isRoomsLoading ? (
                      <MenuItem disabled>Loading...</MenuItem>
                    ) : (
                      meetingRooms?.map((room) => (
                        <MenuItem key={room.room_id} value={room.room_id.toString()}>
                          {room.room_name} ({room.location} - {room.capacity} seats)
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  <FormHelperText error>
                    {formik.touched.room_id && formik.errors.room_id}
                  </FormHelperText>
                </FormControl>
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    name="status_id"
                    value={formik.values.status_id}
                    onChange={formik.handleChange}
                    label="Status"
                    error={formik.touched.status_id && Boolean(formik.errors.status_id)}
                  >
                    <MenuItem value="">
                      <em>Select Status</em>
                    </MenuItem>
                    {isStatusLoading ? (
                      <MenuItem disabled>Loading statuses...</MenuItem>
                    ) : (
                      statusOptions?.map((status) => (
                        <MenuItem key={status.status_id} value={status.status_id.toString()}>
                          {status.status_name}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  <FormHelperText error>
                    {formik.touched.status_id && formik.errors.status_id}
                  </FormHelperText>
                </FormControl>
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="Start Time"
                    value={dayjs(formik.values.start_date_time)}
                    onChange={(newValue) =>
                      formik.setFieldValue(
                        "start_date_time",
                        newValue ? dayjs(newValue).format("YYYY-MM-DD HH:mm:ss") : ""
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          formik.touched.start_date_time && Boolean(formik.errors.start_date_time),
                        helperText: formik.touched.start_date_time && formik.errors.start_date_time
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  name="max_attendees"
                  label="Max Attendees"
                  value={formik.values.max_attendees}
                  InputProps={{ readOnly: true }}
                  disabled
                  error={formik.touched.max_attendees && Boolean(formik.errors.max_attendees)}
                  helperText={
                    formik.touched.max_attendees && formik.errors.max_attendees
                      ? formik.errors.max_attendees
                      : selectedRoomCapacity
                      ? `Room capacity: ${selectedRoomCapacity} seats`
                      : "Select a room first to see capacity"
                  }
                />
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="End Time"
                    value={dayjs(formik.values.end_date_time)}
                    onChange={(newValue) =>
                      formik.setFieldValue(
                        "end_date_time",
                        newValue ? dayjs(newValue).format("YYYY-MM-DD HH:mm:ss") : ""
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: formik.touched.end_date_time && Boolean(formik.errors.end_date_time),
                        helperText: formik.touched.end_date_time && formik.errors.end_date_time
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid2>

              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  name="meeting_notes"
                  label="Notes"
                  value={formik.values.meeting_notes}
                  onChange={formik.handleChange}
                />
              </Grid2>
            </Grid2>
          </FormSection>

          {/* Attendees Section */}
          <FormSection elevation={1}>
            <SectionTitle variant="h6">
              Attendees
              {selectedRoomCapacity && (
                <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                  (Room capacity: {selectedRoomCapacity} seats)
                </Typography>
              )}
            </SectionTitle>

            <Grid2 container spacing={3}>
              <Grid2 size={{ xs: 12 }}>
                <FormControl fullWidth>
                  <Autocomplete
                    multiple
                    options={(employees || []).filter(
                      (emp) =>
                        !formik.values.attendees.some(
                          (a) => a.employee_id === emp.employee_id && a.is_guest === 0
                        )
                    )}
                    getOptionLabel={(option) =>
                      `${option.employee_code || "EMP-" + option.employee_id} - ${
                        option.first_name
                      } ${option.last_name}`
                    }
                    loading={isEmployeesLoading}
                    noOptionsText="No employees found"
                    value={formik.values.attendees
                      .filter((a) => a.is_guest === 0 && a.employee_id)
                      .map((a) => {
                        const fullEmployee = employees?.find(
                          (emp) => emp.employee_id === a.employee_id
                        );
                        if (fullEmployee) return fullEmployee;

                        return {
                          employee_id: a.employee_id,
                          first_name: a.attendee_name?.split(" ")[0] || "",
                          last_name: a.attendee_name?.split(" ").slice(1).join(" ") || "",
                          email: a.attendee_email || "",
                          employee_code: a.employee_code || `EMP-${a.employee_id}`
                        };
                      })}
                    inputValue={search}
                    onInputChange={(event, newInputValue, reason) => {
                      if (reason === "input") {
                        setSearch(newInputValue);
                      }
                    }}
                    onChange={handleEmployeeChange}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Search Employees"
                        placeholder="Type to search employees..."
                        helperText={
                          selectedRoomCapacity && formik.values.attendees.length > 0
                            ? `${formik.values.attendees.length}/${selectedRoomCapacity} attendees selected`
                            : undefined
                        }
                      />
                    )}
                    isOptionEqualToValue={(option, value) =>
                      option.employee_id === value.employee_id
                    }
                    filterSelectedOptions
                    disableCloseOnSelect
                    clearOnBlur={false}
                    selectOnFocus={false}
                    handleHomeEndKeys
                  />
                </FormControl>
              </Grid2>

              <Grid2 size={{ xs: 12 }}>
                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 500 }}>
                  Add External Guests
                </Typography>
                <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
                  <TextField
                    label="Guest Name"
                    value={guest.name}
                    onChange={(e) => setGuest({ ...guest, name: e.target.value })}
                    sx={{ minWidth: 200 }}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddGuest();
                      }
                    }}
                  />
                  <TextField
                    label="Guest Email (optional)"
                    type="email"
                    value={guest.email}
                    onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                    sx={{ minWidth: 200 }}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddGuest();
                      }
                    }}
                  />
                  <Button
                    variant="outlined"
                    onClick={handleAddGuest}
                    disabled={
                      !guest.name.trim() ||
                      (selectedRoomCapacity &&
                        formik.values.attendees.length >= selectedRoomCapacity)
                    }
                  >
                    Add Guest
                  </Button>
                </Box>
              </Grid2>

              <Grid2 size={{ xs: 12 }}>
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
                  Meeting Attendees ({formik.values.attendees.length}
                  {selectedRoomCapacity && `/${selectedRoomCapacity}`})
                </Typography>

                {formik.values.attendees.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
                    No attendees added yet. Please add employees or guests above.
                  </Typography>
                ) : (
                  <>
                    {selectedRoomCapacity &&
                      formik.values.attendees.length > selectedRoomCapacity && (
                        <Box sx={{ mb: 2, p: 2, bgcolor: "error.light", borderRadius: 1 }}>
                          <Typography variant="body2" color="error.contrastText">
                            ⚠️ Warning: You have {formik.values.attendees.length} attendees but the
                            room capacity is only {selectedRoomCapacity} seats.
                          </Typography>
                        </Box>
                      )}

                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                      {formik.values.attendees.map((attendee, index) => (
                        <Chip
                          key={attendee.attendance_id || index}
                          label={
                            attendee.is_guest
                              ? `👤 ${attendee.attendee_name} (${
                                  attendee.attendee_email || "no email"
                                })`
                              : `👨‍💼 ${attendee.attendee_name}`
                          }
                          onDelete={() => handleRemoveAttendee(index)}
                          deleteIcon={<DeleteIcon />}
                          variant="outlined"
                          color={attendee.is_guest ? "secondary" : "primary"}
                        />
                      ))}
                    </Box>
                  </>
                )}
              </Grid2>
            </Grid2>
          </FormSection>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
            <Button variant="outlined" color="secondary" onClick={handleCancel}>
              Cancel
            </Button>
            <LoadingButton
              variant="contained"
              type="submit"
              loading={createMeetingMutation.isPending || updateMeetingMutation.isPending}
              disabled={formik.values.attendees.length === 0}
            >
              {id ? "Update Meeting" : "Book Meeting"}
            </LoadingButton>
          </Box>
        </form>
      </Card>
    </Container>
  );
};

export default MeetingBookingForm;
