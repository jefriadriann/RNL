import express from "express";
import pg from "pg";
import { OAuth2Client } from "google-auth-library";
import cookies from "cookie-parser";
import { randomBytes } from "node:crypto";
import { change, seed, validateProof } from "./core.js";
const app = express(),
  { DATABASE_URL, GOOGLE_ID, GOOGLE_SECRET, ORIGIN, COOKIE_SECRET, PORT } =
    process.env;
const live = !!(
  DATABASE_URL &&
  GOOGLE_ID &&
  GOOGLE_SECRET &&
  ORIGIN &&
  COOKIE_SECRET?.length >= 32
);
const prod = process.argv.includes("--prod");
if (!live && prod && process.env.DEMO !== "1")
  throw Error(
    "Konfigurasi belum lengkap. Untuk demo terisolasi gunakan DEMO=1.",
  );
const pool = live && new pg.Pool({ connectionString: DATABASE_URL });
const google = () =>
  new OAuth2Client(GOOGLE_ID, GOOGLE_SECRET, ORIGIN + "/callback");
const opts = {
  signed: true,
  httpOnly: true,
  secure: ORIGIN?.startsWith("https"),
  sameSite: "lax",
  maxAge: 8 * 3600000,
};
app.use(cookies(COOKIE_SECRET), express.json({ limit: "4mb" }));
app.use((req, res, next) => {
  res.set("X-Frame-Options", "DENY");
  res.set("Cache-Control", "no-store");
  next();
});
if (live) {
  app.get("/login", (req, res) => {
    let state = randomBytes(32).toString("hex");
    res
      .cookie("state", state, opts)
      .redirect(
        google().generateAuthUrl({
          scope: ["openid", "email", "profile"],
          state,
          prompt: "select_account",
        }),
      );
  });
  app.get("/callback", async (req, res) => {
    try {
      if (!req.query.state || req.query.state !== req.signedCookies.state)
        throw Error();
      res.clearCookie("state");
      const g = google(),
        { tokens } = await g.getToken(req.query.code);
      const p = (
        await g.verifyIdToken({ idToken: tokens.id_token, audience: GOOGLE_ID })
      ).getPayload();
      if (!p.email_verified) throw Error();
      res
        .cookie(
          "user",
          {
            email: p.email.toLowerCase(),
            name: p.name,
            first: p.given_name,
            photo: p.picture,
            exp: Date.now() + opts.maxAge,
          },
          opts,
        )
        .redirect("/");
    } catch {
      res.status(401).send("Login gagal. Silakan kembali dan coba lagi.");
    }
  });
  app.post("/logout", (req, res) => res.clearCookie("user").redirect("/"));
}
app.all(["/api", "/proof/:id"], async (req, res) => {
  if (!live) return res.json({ demo: true });
  let user = req.signedCookies.user;
  if (!user || user.exp < Date.now()) return res.json({ login: true });
  let c;
  try {
    c = await pool.connect();
    await c.query("begin");
    await c.query("select set_config('app.email',$1,true)", [user.email]);
    const m = (
      await c.query("select * from members where email=$1", [user.email])
    ).rows[0];
    if (!m)
      throw Error("Akses ditolak. Hubungi pemilik untuk mendaftarkan email.");
    if (req.params.id) {
      const file = await c.query(
        "select content from proofs where org=$1 and id=$2",
        [m.org, req.params.id],
      );
      await c.query("commit");
      if (!file.rows.length) return res.sendStatus(404);
      return res.type("application/octet-stream").send(file.rows[0].content);
    }
    const write = req.method === "POST";
    if (
      write &&
      (req.headers.origin !== ORIGIN ||
        !req.is("application/json") ||
        m.role === "reader" ||
        (m.role === "operator" &&
          !["orders", "trips", "read"].includes(req.body.key)))
    )
      throw Error("Akses ditolak");
    let { version, data } = (
      await c.query(
        "select * from workspaces where org=$1" + (write ? " for update" : ""),
        [m.org],
      )
    ).rows[0];
    data ??= seed();
    if (write) {
      if (version !== req.body.version)
        throw Error("Data berubah. Muat ulang sebelum menyimpan.");
      if (req.body.key === "proof") {
        const file = req.body.data.file;
        const proof = validateProof(file);
        await c.query(
          "insert into proofs(id,org,actor,content) values($1,$2,$3,$4)",
          [proof.id, m.org, m.email, Buffer.from(file.split(",")[1], "base64")],
        );
        req.body.data = { ...req.body.data, ...proof, file: "" };
      }
      data = change(data, req.body, m.email);
      await c.query(
        "update workspaces set version=version+1,data=$1 where org=$2",
        [data, m.org],
      );
      version++;
    }
    await c.query("commit");
    res.json({ user: { ...user, role: m.role }, version, data });
  } catch (e) {
    await c?.query("rollback");
    res
      .status(400)
      .json({
        error:
          e.code || e instanceof TypeError
            ? "Periksa data dan koneksi database."
            : e.message,
      });
  } finally {
    c?.release();
  }
});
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
