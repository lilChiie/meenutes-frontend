const navigations = [
  { name: "Dashboard", path: "/dashboard/default", icon: "dashboard" },
  {
    name: "Meetings",
    icon: "group",
    children: [
      { name: "Internal", iconText: "I", path: "/meeting/internal" },
      { name: "Events", iconText: "E", path: "/meeting/event" }
    ]
  },
  {
    name: "Calendar",
    icon: "event",
    children: [
      { name: "Day", iconText: "D", path: "/calendar/day" },
      { name: "Week", iconText: "W", path: "/calendar/week" },
      { name: "Month", iconText: "M", path: "/calendar/month" }
    ]
  }
];

export default navigations;
