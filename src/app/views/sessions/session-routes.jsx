import Loadable from "app/components/Loadable";
import { lazy } from "react";

const NotFound = lazy(() => import("./NotFound"));

const JwtLogin = Loadable(lazy(() => import("./login/JwtLogin")));

const sessionRoutes = [
  { path: "/session/signin", element: <JwtLogin /> },
  { path: "*", element: <NotFound /> }
];

export default sessionRoutes;
