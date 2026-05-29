import React from "react";
import {
  Box,
  Card,
  CardContent,
  Grid2,
  Typography,
  Chip,
  Divider
} from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import dayjs from "dayjs";
import {
  CalendarToday as CalendarTodayIcon,
  MeetingRoom as MeetingRoomIcon,
  Person as PersonIcon,
  Description as DescriptionIcon
} from "@mui/icons-material";

const InfoCard = styled(Card)(({ theme }) => ({
  height: "100%",
  transition: "transform 0.2s",
  "&:hover": {
    transform: "translateY(-4px)"
  }
}));

const StatusBadge = styled(Chip)(({ theme, status }) => {
  const colorMap = {
    1: { bg: theme.palette.primary.light, color: theme.palette.primary.main },
    2: { bg: theme.palette.warning.light, color: theme.palette.warning.main },
    3: { bg: theme.palette.success.light, color: theme.palette.success.main },
    4: { bg: theme.palette.error.light, color: theme.palette.error.main }
  };
  const { bg, color } = colorMap[status] || colorMap[1];

  return {
    backgroundColor: bg,
    color,
    fontWeight: 600
  };
});

const MeetingInfo = ({ meetingDetail }) => {
  const theme = useTheme();

  if (!meetingDetail) return null;

  return (
    <>
      {/* Header Section */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
            {meetingDetail.meeting_title}
          </Typography>
          <StatusBadge label={meetingDetail.status_name} status={meetingDetail.status_id} />
        </Box>
        <Typography variant="body2" color="text.secondary">
          Meeting ID: #{meetingDetail.meeting_id}
        </Typography>
      </Box>

      {/* Meeting Information Cards */}
      <Grid2 container spacing={3} sx={{ mb: 3 }}>
        <Grid2 size={{ xs: 12, md: 6, lg: 3 }}>
          <InfoCard elevation={2}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <CalendarTodayIcon sx={{ color: theme.palette.primary.main, mr: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Date & Time
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                {dayjs.utc(meetingDetail.start_date_time).format("MMM D, YYYY")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dayjs.utc(meetingDetail.start_date_time).format("HH:mm")} -{" "}
                {dayjs.utc(meetingDetail.end_date_time).format("HH:mm")}
              </Typography>
            </CardContent>
          </InfoCard>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 6, lg: 3 }}>
          <InfoCard elevation={2}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <MeetingRoomIcon sx={{ color: theme.palette.info.main, mr: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Room
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {meetingDetail.room_name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {meetingDetail.location}
              </Typography>
            </CardContent>
          </InfoCard>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 6, lg: 3 }}>
          <InfoCard elevation={2}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <PersonIcon sx={{ color: theme.palette.success.main, mr: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Organizer
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                {meetingDetail.author_name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {meetingDetail.author_email}
              </Typography>
            </CardContent>
          </InfoCard>
        </Grid2>
      </Grid2>

      {/* Meeting Purpose */}
      <Card elevation={2} sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <DescriptionIcon sx={{ color: theme.palette.text.secondary, mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Meeting Purpose
            </Typography>
          </Box>
          <Typography variant="body1" color="text.secondary">
            {meetingDetail.meeting_purpose || "No purpose specified"}
          </Typography>
          {meetingDetail.meeting_notes && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
                Note: {meetingDetail.meeting_notes}
              </Typography>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
};

export default MeetingInfo;