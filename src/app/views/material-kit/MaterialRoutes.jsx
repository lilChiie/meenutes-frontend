import { lazy } from "react";
import Loadable from "app/components/Loadable";

const CalendarDaily = Loadable(lazy(() => import("../Calendar/Daily")));
const CalendarWeekly = Loadable(lazy(() => import("../Calendar/Weekly")));
const CalendarMonthly = Loadable(lazy(() => import("../Calendar/Monthly")));

const InternalMeeting = Loadable(lazy(() => import("../Internal/Internal")));
const InternalDivisions = Loadable(lazy(() => import("../Internal/InternalDivision")));

const EventMeeting = Loadable(lazy(() => import("../Event/Event")));
const EventDetail = Loadable(lazy(() => import("../Event/EventDetail")));
const EventDivision = Loadable(lazy(() => import("../Event/EventDivision")));

const AddMeetingMinutes = Loadable(lazy(() => import("../Minutes/AddMinutes")));
const MinutesDetail = Loadable(lazy(() => import("../Minutes/MinutesDetail")));

const materialRoutes = [
  { path: "/calendar/month", element: <CalendarMonthly /> },
  { path: "/calendar/week", element: <CalendarWeekly /> },
  { path: "/calendar/day", element: <CalendarDaily /> },

  { path: "/meeting/internal", element: <InternalMeeting /> },
  { path: "/internal/divisions/:divisionId", element: <InternalDivisions /> },

  { path: "/meeting/event", element: <EventMeeting /> },
  { path: "/event/detail/:id", element: <EventDetail /> },
  {
    path: "/events/:eventId/divisions/:divisionId",
    element: <EventDivision />
  },
  { path: "/minutes/:id", element: <MinutesDetail /> },

  { path: "/events/:eventId/minutes/create", element: <AddMeetingMinutes /> },
  { path: "/events/:eventId/divisions/:divisionId/minutes/create", element: <AddMeetingMinutes /> },
  { path: "/internal/minutes/create", element: <AddMeetingMinutes /> },
  { path: "/internal/divisions/:divisionId/minutes/create", element: <AddMeetingMinutes /> }
];

export default materialRoutes;
