import express from "express";
import app from "./backend.js";
const { PORT } = process.env;
const prod = process.argv.includes("--prod");
if (prod) app.use(express.static("dist"));
else
  app.use(
    (
      await (
        await import("vite")
      ).createServer({
        server: {
          middlewareMode: true,
          fs: {
            strict: true,
            allow: [process.cwd()],
            deny: [".env*", "**/.git/**", "**/server.js", "**/*.sql"],
          },
        },
      })
    ).middlewares,
  );
app.listen(PORT || 3000, "0.0.0.0");
