import express from "express";
import request from "supertest";
import { apiKeyAuth } from "../src/middleware/apiKeyAuth";

const app = express();
app.use(apiKeyAuth(["key-one", "key-two"]));
app.get("/", (_req, res) => res.json({ ok: true }));

describe("apiKeyAuth", () => {
  it("rejects a request with no key", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Missing API key");
  });

  it("rejects a wrong key", async () => {
    const res = await request(app).get("/").set("x-api-key", "key-three");
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Invalid API key");
  });

  it("accepts a Bearer key", async () => {
    const res = await request(app).get("/").set("Authorization", "Bearer key-two");
    expect(res.status).toBe(200);
  });

  it("accepts an x-api-key header", async () => {
    const res = await request(app).get("/").set("x-api-key", "key-one");
    expect(res.status).toBe(200);
  });
});
