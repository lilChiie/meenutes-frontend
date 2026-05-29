import { lazy } from "react";
import Loadable from "app/components/Loadable";

const AppForm = Loadable(lazy(() => import("./forms/AppForm")));
const AppMenu = Loadable(lazy(() => import("./menu/AppMenu")));
const AppIcon = Loadable(lazy(() => import("./icons/AppIcon")));
const AppProgress = Loadable(lazy(() => import("./AppProgress")));
const AppRadio = Loadable(lazy(() => import("./radio/AppRadio")));
const AppTable = Loadable(lazy(() => import("./tables/AppTable")));
const AppSwitch = Loadable(lazy(() => import("./switch/AppSwitch")));
const AppSlider = Loadable(lazy(() => import("./slider/AppSlider")));
const AppDialog = Loadable(lazy(() => import("./dialog/AppDialog")));
const AppButton = Loadable(lazy(() => import("./buttons/AppButton")));
const AppCheckbox = Loadable(lazy(() => import("./checkbox/AppCheckbox")));
const AppSnackbar = Loadable(lazy(() => import("./snackbar/AppSnackbar")));
const AppAutoComplete = Loadable(lazy(() => import("./auto-complete/AppAutoComplete")));
const AppExpansionPanel = Loadable(lazy(() => import("./expansion-panel/AppExpansionPanel")));
const Dashboard = Loadable(lazy(() => import("../dashboard/dashboard")));

const BookingList = Loadable(lazy(() => import("../Booking/BookingList")));
const BookingAdd = Loadable(lazy(() => import("../Booking/BookingAdd")));
const BookingDetail = Loadable(lazy(() => import("../Booking/BookingDetail")));
const MeetingStart = Loadable(lazy(() => import("../Booking/MeetingStart")));
const BookingMonthly = Loadable(lazy(() => import("../Booking/BookingMonthly")));
const MeetingListWeekly = Loadable(lazy(() => import("../Booking/MeetingListWeekly")));
const MeetingListDaily = Loadable(lazy(() => import("../Booking/MeetingListDaily")));
const ManagementRooms = Loadable(lazy(() => import("../Management/RoomList")));
const ManagementUser = Loadable(lazy(() => import("../Management/UserList")));

const materialRoutes = [
  { path: "/material/table", element: <AppTable /> },
  { path: "/material/form", element: <AppForm /> },
  { path: "/material/buttons", element: <AppButton /> },
  { path: "/material/icons", element: <AppIcon /> },
  { path: "/material/progress", element: <AppProgress /> },
  { path: "/material/menu", element: <AppMenu /> },
  { path: "/material/checkbox", element: <AppCheckbox /> },
  { path: "/material/switch", element: <AppSwitch /> },
  { path: "/material/radio", element: <AppRadio /> },
  { path: "/material/slider", element: <AppSlider /> },
  { path: "/material/autocomplete", element: <AppAutoComplete /> },
  { path: "/material/expansion-panel", element: <AppExpansionPanel /> },
  { path: "/material/dialog", element: <AppDialog /> },
  { path: "/material/snackbar", element: <AppSnackbar /> },
  { path: "/dashboard", element: <Dashboard /> },

  { path: "/booking/list", element: <BookingList /> },
  { path: "/booking/add", element: <BookingAdd /> },
  { path: "/meeting/detail", element: <BookingDetail /> },
  { path: "/meeting/start", element: <MeetingStart /> },
  { path: "/meeting/month", element: <BookingMonthly /> },
  { path: "/meeting/week", element: <MeetingListWeekly /> },
  { path: "/meeting/day", element: <MeetingListDaily /> },
  { path: "/management/rooms", element: <ManagementRooms /> },
  { path: "/management/user", element: <ManagementUser /> }
];

export default materialRoutes;
