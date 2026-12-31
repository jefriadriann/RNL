import { mode } from "./mode.js";

// Only a boolean is exposed. Never inline server credentials.
export default {
  define: {
    __RNL_STATIC_DEMO__: JSON.stringify(
      process.env.VERCEL === "1" && mode(process.env, true) === "demo",
    ),
  },
};
