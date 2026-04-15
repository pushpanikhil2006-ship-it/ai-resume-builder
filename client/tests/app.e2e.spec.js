import { expect, test } from "@playwright/test";

const resumeResponse = {
  _id: "resume-1",
  title: "My Resume",
  personal: {
    fullName: "Test User",
    email: "test@example.com",
    phone: "",
    address: "",
    summary: "Experienced engineer delivering reliable products across backend and frontend systems.",
    linkedin: "",
    github: "",
    website: "",
  },
  education: [],
  experience: [],
  skills: ["React", "Node.js"],
  projects: [],
  certifications: [],
};

test("full app integration flow", async ({ page }) => {
  await page.route("**/api/auth/signup", async (route) => {
    await route.fulfill({ json: { token: "token-1", user: { id: "u1", name: "Test User", email: "test@example.com" } } });
  });
  await page.route("**/api/resumes", async (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({ json: [resumeResponse] });
    }
    if (route.request().method() === "POST") {
      return route.fulfill({ json: resumeResponse, status: 201 });
    }
    return route.continue();
  });
  await page.route("**/api/resumes/resume-1", async (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: resumeResponse });
    if (route.request().method() === "PUT") return route.fulfill({ json: { ...resumeResponse, ...JSON.parse(route.request().postData() || "{}") } });
    return route.continue();
  });
  await page.route("**/api/ai/analyze", async (route) => {
    await route.fulfill({
      json: {
        success: true,
        data: {
          atsScore: 87,
          improvements: ["Add quantified impact in experience bullets."],
          suggestedChanges: ["Tighten summary focus."],
          improvedSummary: "Software engineer with 6+ years of measurable impact shipping high-quality products.",
        },
      },
    });
  });

  await page.goto("/login");
  await expect(page.getByText("Don't have an account?")).toBeVisible();
  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/signup$/);
  await expect(page.getByText("Already have an account?")).toBeVisible();
  await page.getByRole("link", { name: "Login" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("link", { name: "Sign up" }).click();

  await page.getByPlaceholder("Name").fill("Test User");
  await page.getByPlaceholder("Email").fill("test@example.com");
  await page.getByPlaceholder("Password", { exact: true }).fill("Password123");
  await page.getByPlaceholder("Confirm Password").fill("Password123");
  await page.getByRole("button", { name: "Create Account" }).click();

  await expect(page.getByText("Welcome back, Test User")).toBeVisible();
  await page.getByRole("link", { name: "Create New Resume" }).click();
  await expect(page.getByText("Resume Form")).toBeVisible();

  await page.getByPlaceholder("Resume title").fill("Senior Engineer Resume");
  await page.getByRole("button", { name: "Summary" }).click();
  await page.getByLabel("Summary").fill(
    "Seasoned software engineer with over seven years delivering scalable applications in fast-paced teams."
  );
  await page.getByRole("button", { name: "Experience" }).click();
  await page.getByRole("button", { name: "Add Experience" }).click();
  await page.getByLabel("Experience Title").fill("Senior Software Engineer");
  await page.getByLabel("Description").fill("Led high-impact projects across web and API platforms.");
  await page.getByRole("button", { name: "Education" }).click();
  await page.getByRole("button", { name: "Add Education" }).click();
  await page.getByLabel("Education Title").fill("B.Tech Computer Science");
  await page.getByRole("button", { name: "Projects" }).click();
  await page.getByRole("button", { name: "Add Project" }).click();
  await page.getByLabel("Project Title").fill("AI Resume Builder");
  await page.getByRole("button", { name: "Save Resume" }).click();
  await page.getByRole("button", { name: "AI Suggestion" }).click();
  await page.getByPlaceholder("e.g. Software Engineer").fill("Senior Full Stack Engineer");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByText("AI Suggestions & Changes")).toBeVisible();
  await expect(page.getByText("87 / 100")).toBeVisible();
  await page.getByRole("button", { name: "Apply Changes" }).click();
  await page.getByRole("button", { name: "Download Resume (PDF)" }).click();
  await expect(page.getByText("Software engineer with 6+ years").first()).toBeVisible();
});
