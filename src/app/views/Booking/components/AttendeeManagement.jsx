import React, { useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid2,
  Typography,
  Button,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  IconButton,
  Tooltip,
  Paper,
  CircularProgress,
  TextField,
  FormControl,
  Autocomplete
} from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import {
  Group as GroupIcon,
  Save as SaveIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon
} from "@mui/icons-material";

const ParticipantRow = styled(TableRow)(({ theme, checked }) => ({
  backgroundColor: checked ? `${theme.palette.success.light}10` : "inherit",
  "&:hover": {
    backgroundColor: checked ? `${theme.palette.success.light}20` : theme.palette.action.hover
  }
}));

const AttendeeManagement = ({
  participants,
  setParticipants,
  employees,
  isEmployeesLoading,
  search,
  setSearch,
  guest,
  setGuest,
  attendeeError,
  setAttendeeError,
  isSavingAttendance,
  onSaveAttendance,
  onAddGuest
}) => {
  const theme = useTheme();

  // Calculate attendance statistics
  const stats = useMemo(() => {
    const total = participants.length;
    const present = participants.filter((p) => p.attendance_status === "present").length;
    const absent = participants.filter((p) => p.attendance_status === "absent").length;
    const pending = total - present - absent;
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;

    return { total, present, absent, pending, attendanceRate };
  }, [participants]);

  const allChecked = participants.every((p) => p.attendance_status === "present");
  const someChecked = participants.some((p) => p.attendance_status === "present") && !allChecked;

  const handleAttendanceToggle = (participantId) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.participant_id === participantId
          ? {
              ...p,
              attendance_status: p.attendance_status === "present" ? null : "present"
            }
          : p
      )
    );
  };

  const handleMarkAbsent = (participantId) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.participant_id === participantId ? { ...p, attendance_status: "absent" } : p
      )
    );
  };

  const handleSelectAll = (event) => {
    const newStatus = event.target.checked ? "present" : null;
    setParticipants((prev) => prev.map((p) => ({ ...p, attendance_status: newStatus })));
  };

  const handleEmployeeChange = (_, newValue, reason, details) => {
    const current = [...participants];

    if (reason === "selectOption" && details?.option) {
      const emp = details.option;
      const employeeName = `${emp.first_name} ${emp.last_name}`;

      // Check for duplicates
      const alreadyExists = current.some(
        (p) =>
          (p.employee_id && p.employee_id === emp.employee_id) ||
          (p.name && p.name.toLowerCase() === employeeName.toLowerCase())
      );

      if (alreadyExists) {
        const errorMsg = `"${employeeName}" is already added. You cannot add the same person twice.`;
        setAttendeeError(errorMsg);
        setTimeout(() => setAttendeeError(""), 3000);
        return;
      }

      current.push({
        participant_id: Date.now() + Math.random(),
        employee_id: emp.employee_id,
        name: employeeName,
        email: emp.email || null,
        attendance_status: null,
        is_guest: 0
      });
    } else if (reason === "removeOption" && details?.option) {
      const indexToRemove = current.findIndex(
        (p) => p.employee_id === details.option.employee_id && p.is_guest === 0
      );
      if (indexToRemove !== -1) {
        current.splice(indexToRemove, 1);
      }
    } else if (reason === "clear") {
      return;
    }

    setParticipants(current);
    setAttendeeError("");
  };

  return (
    <>
      {/* Attendance Statistics */}
      <Grid2 container spacing={2} sx={{ mb: 3 }}>
        <Grid2 size={12}>
          <Alert severity="info">
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Attendance Rate: {stats.attendanceRate}% ({stats.present} of {stats.total} attendees)
            </Typography>
          </Alert>
        </Grid2>
        <Grid2 size={{ xs: 6, sm: 3 }}>
          <Paper
            elevation={2}
            sx={{ p: 2, textAlign: "center", bgcolor: theme.palette.success.light }}
          >
            <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.success.dark }}>
              {stats.present}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Present
            </Typography>
          </Paper>
        </Grid2>
        <Grid2 size={{ xs: 6, sm: 3 }}>
          <Paper
            elevation={2}
            sx={{ p: 2, textAlign: "center", bgcolor: theme.palette.error.light }}
          >
            <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.error.dark }}>
              {stats.absent}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Absent
            </Typography>
          </Paper>
        </Grid2>
        <Grid2 size={{ xs: 6, sm: 3 }}>
          <Paper
            elevation={2}
            sx={{ p: 2, textAlign: "center", bgcolor: theme.palette.warning.light }}
          >
            <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.warning.dark }}>
              {stats.pending}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Pending
            </Typography>
          </Paper>
        </Grid2>
        <Grid2 size={{ xs: 6, sm: 3 }}>
          <Paper
            elevation={2}
            sx={{ p: 2, textAlign: "center", bgcolor: theme.palette.primary.light }}
          >
            <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.dark }}>
              {stats.total}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total
            </Typography>
          </Paper>
        </Grid2>
      </Grid2>

      {/* Add Attendees Section */}
      <Card elevation={2} sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <GroupIcon sx={{ color: theme.palette.text.secondary, mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Add Attendees
            </Typography>
          </Box>

          {attendeeError && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setAttendeeError("")}>
              {attendeeError}
            </Alert>
          )}

          <Grid2 container spacing={3}>
            {/* Employee Search */}
            <Grid2 size={{ xs: 12 }}>
              <FormControl fullWidth>
                <Autocomplete
                  multiple
                  options={(employees || []).filter(
                    (emp) =>
                      !participants.some((p) => p.employee_id === emp.employee_id && p.is_guest === 0)
                  )}
                  getOptionLabel={(option) =>
                    `${option.employee_code || "EMP-" + option.employee_id} - ${option.first_name} ${
                      option.last_name
                    }`
                  }
                  loading={isEmployeesLoading}
                  noOptionsText="No employees found"
                  value={participants
                    .filter((p) => p.is_guest === 0 && p.employee_id)
                    .map((p) => {
                      const fullEmployee = employees?.find((emp) => emp.employee_id === p.employee_id);
                      if (fullEmployee) return fullEmployee;

                      return {
                        employee_id: p.employee_id,
                        first_name: p.name?.split(" ")[0] || "",
                        last_name: p.name?.split(" ").slice(1).join(" ") || "",
                        email: p.email || "",
                        employee_code: `EMP-${p.employee_id}`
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
                        participants.length > 0 ? `${participants.length} attendees added` : undefined
                      }
                    />
                  )}
                  isOptionEqualToValue={(option, value) => option.employee_id === value.employee_id}
                  filterSelectedOptions
                  disableCloseOnSelect
                  clearOnBlur={false}
                  selectOnFocus={false}
                  handleHomeEndKeys
                />
              </FormControl>
            </Grid2>

            {/* Add Guest Section */}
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
                      onAddGuest();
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
                      onAddGuest();
                    }
                  }}
                />
                <Button variant="outlined" onClick={onAddGuest} disabled={!guest.name.trim()}>
                  Add Guest
                </Button>
              </Box>
            </Grid2>
          </Grid2>
        </CardContent>
      </Card>

      {/* Participants List */}
      <Card elevation={2}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <GroupIcon sx={{ color: theme.palette.text.secondary, mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Participants ({participants.length})
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="primary"
              startIcon={isSavingAttendance ? <CircularProgress size={20} /> : <SaveIcon />}
              onClick={onSaveAttendance}
              disabled={isSavingAttendance || participants.length === 0}
            >
              {isSavingAttendance ? "Saving..." : "Save Attendance"}
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={someChecked}
                      checked={allChecked}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Participant</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {participants.length > 0 ? (
                  participants.map((participant) => (
                    <ParticipantRow
                      key={participant.participant_id}
                      checked={participant.attendance_status === "present"}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={participant.attendance_status === "present"}
                          onChange={() => handleAttendanceToggle(participant.participant_id)}
                        />
                      </TableCell>

                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {participant.name}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {participant.email}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        {participant.attendance_status === "present" && (
                          <Chip
                            icon={<CheckCircleIcon />}
                            label="Present"
                            size="small"
                            color="success"
                          />
                        )}
                        {participant.attendance_status === "absent" && (
                          <Chip icon={<CancelIcon />} label="Absent" size="small" color="error" />
                        )}
                        {!participant.attendance_status && (
                          <Chip label="Pending" size="small" color="warning" variant="outlined" />
                        )}
                      </TableCell>

                      <TableCell align="center">
                        {participant.attendance_status !== "absent" && (
                          <Tooltip title="Mark as Absent">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleMarkAbsent(participant.participant_id)}
                            >
                              <CancelIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </ParticipantRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No participants available.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
};

export default AttendeeManagement;