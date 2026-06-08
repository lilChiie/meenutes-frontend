const navigations = [
  { name: "Beranda", path: "/dashboard/default", icon: "dashboard" },
  {
    name: "Rapat",
    icon: "group",
    children: [
      { name: "Internal", iconText: "I", path: "/meeting/internal" },
      { name: "Acara", iconText: "A", path: "/meeting/event" }
    ]
  },
  {
    name: "Kalender",
    icon: "event",
    children: [
      { name: "Day", iconText: "D", path: "/calendar/day" },
      { name: "Week", iconText: "W", path: "/calendar/week" },
      { name: "Month", iconText: "M", path: "/calendar/month" }
    ]
  }
];

export default navigations;
