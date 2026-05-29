import Mock from "./mock";

import "./db/auth";
import "./db/ecommerce";
import "./db/notification";

Mock.onAny().passThrough();
export * from "./meetings";
export * from "./meeting_rooms";
export * from "./employees";
export * from "./status";
export * from "./auth";
export * from "./attendance";
export * from "./summarization";
