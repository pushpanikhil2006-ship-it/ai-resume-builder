import request from "supertest";
import { beforeAll, describe, expect, it, vi } from "vitest";

process.env.JWT_SECRET = "test-secret-key";
process.env.GEMINI_API_KEY = "test-gemini";

let app;
const users = [];
const resumes = [];

vi.mock("../src/models/User.js", () => ({
  default: class MockUser {
    static async findOne(query) {
      return users.find((u) => u.email === query.email) || null;
    }
    static async create(payload) {
      const doc = { _id: `u${users.length + 1}`, ...payload };
      users.push(doc);
      return doc;
    }
  },
}));

vi.mock("../src/models/Resume.js", () => ({
  default: class MockResume {
    static async create(payload) {
      const doc = { _id: `r${resumes.length + 1}`, updatedAt: new Date(), ...payload };
      resumes.push(doc);
      return doc;
    }
    static find(query) {
      return {
        sort: async () => resumes.filter((r) => r.user === query.user),
      };
    }
    static async findOne(query) {
      return resumes.find((r) => r._id === query._id && r.user === query.user) || null;
    }
    static async findOneAndUpdate(query, payload) {
      const idx = resumes.findIndex((r) => r._id === query._id && r.user === query.user);
      if (idx === -1) return null;
      resumes[idx] = { ...resumes[idx], ...payload, updatedAt: new Date() };
      return resumes[idx];
    }
    static async findOneAndDelete(query) {
      const idx = resumes.findIndex((r) => r._id === query._id && r.user === query.user);
      if (idx >= 0) resumes.splice(idx, 1);
      return null;
    }
  },
}));

beforeAll(async () => {
  const { createApp } = await import("../src/app.js");
  app = createApp();
});

describe("API smoke tests", () => {
  it("supports signup, login, resume CRUD basics", async () => {
    const signup = await request(app).post("/api/auth/signup").send({
      name: "Smoke User",
      email: "smoke@example.com",
      password: "Password123",
    });
    expect(signup.status).toBe(201);
    expect(signup.body.token).toBeTruthy();

    const login = await request(app).post("/api/auth/login").send({
      email: "smoke@example.com",
      password: "Password123",
    });
    expect(login.status).toBe(200);

    const token = login.body.token;
    const created = await request(app)
      .post("/api/resumes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Smoke Resume",
        personal: {
          fullName: "Smoke User",
          email: "smoke@example.com",
          phone: "1234567890",
          location: "Remote",
          summary: "Senior engineer with extensive experience in building scalable applications.",
        },
        education: [],
        experience: [],
        skills: ["Node.js", "React"],
        projects: [],
        certifications: [],
      });
    expect(created.status).toBe(201);
    expect(created.body._id).toBeTruthy();

    const list = await request(app).get("/api/resumes").set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body.length).toBeGreaterThan(0);
  });
});
