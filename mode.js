export function mode(env, production) {
  const {
    DATABASE_URL,
    GOOGLE_ID,
    GOOGLE_SECRET,
    ORIGIN,
    COOKIE_SECRET,
    DEMO,
  } = env;
  const values = [
    DATABASE_URL,
    GOOGLE_ID,
    GOOGLE_SECRET,
    ORIGIN,
    COOKIE_SECRET,
  ];
  if (values.every(Boolean) && COOKIE_SECRET.length >= 32) return "live";
  if (
    DEMO === "1" ||
    (!values.some(Boolean) && (!production || (env.VERCEL === "1" && !DEMO)))
  )
    return "demo";
  return "setup";
}
