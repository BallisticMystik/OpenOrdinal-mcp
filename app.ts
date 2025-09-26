import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => c.text("Jobu Fuck the Dumb"));

export default app;