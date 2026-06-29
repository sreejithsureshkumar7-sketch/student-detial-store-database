import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-c9a813ed/health", (c) => {
  return c.json({ status: "ok" });
});

// Staff Login endpoint
app.post("/make-server-c9a813ed/login", async (c) => {
  try {
    const { name, role, password } = await c.req.json();

    if (!name || !role || !password) {
      return c.json({ error: "Name, role, and password are required" }, 400);
    }

    // Get staff credentials from database
    const staffKey = `staff:${role}:${name.toLowerCase().replace(/\s+/g, '_')}`;
    const staffData = await kv.get(staffKey);

    if (!staffData) {
      return c.json({ error: "Invalid credentials. Please contact administrator." }, 401);
    }

    if (staffData.password !== password) {
      return c.json({ error: "Invalid password" }, 401);
    }

    return c.json({
      success: true,
      user: {
        name: staffData.name,
        role: staffData.role,
        department: staffData.department
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return c.json({ error: `Login failed: ${error.message}` }, 500);
  }
});

// Register staff (for initial setup)
app.post("/make-server-c9a813ed/register-staff", async (c) => {
  try {
    const { name, role, password, department } = await c.req.json();

    if (!name || !role || !password) {
      return c.json({ error: "Name, role, and password are required" }, 400);
    }

    const staffKey = `staff:${role}:${name.toLowerCase().replace(/\s+/g, '_')}`;

    await kv.set(staffKey, {
      name,
      role,
      password,
      department: department || "Computer Science"
    });

    return c.json({ success: true, message: "Staff registered successfully" });
  } catch (error) {
    console.error("Staff registration error:", error);
    return c.json({ error: `Registration failed: ${error.message}` }, 500);
  }
});

// Add student
app.post("/make-server-c9a813ed/students", async (c) => {
  try {
    const studentData = await c.req.json();

    if (!studentData.firstName || !studentData.email) {
      return c.json({ error: "First name and email are required" }, 400);
    }

    const studentId = crypto.randomUUID();
    const studentKey = `student:${studentId}`;

    await kv.set(studentKey, {
      id: studentId,
      ...studentData,
      createdAt: new Date().toISOString()
    });

    // Also maintain a list of all student IDs
    const studentListKey = "students:list";
    const existingList = await kv.get(studentListKey) || { ids: [] };
    existingList.ids.push(studentId);
    await kv.set(studentListKey, existingList);

    return c.json({ success: true, studentId });
  } catch (error) {
    console.error("Student registration error:", error);
    return c.json({ error: `Student registration failed: ${error.message}` }, 500);
  }
});

// Get all students
app.get("/make-server-c9a813ed/students", async (c) => {
  try {
    const studentListKey = "students:list";
    const studentList = await kv.get(studentListKey);

    if (!studentList || !studentList.ids || studentList.ids.length === 0) {
      return c.json({ students: [] });
    }

    const studentKeys = studentList.ids.map(id => `student:${id}`);
    const students = await kv.mget(studentKeys);

    return c.json({ students: students.filter(s => s !== null) });
  } catch (error) {
    console.error("Get students error:", error);
    return c.json({ error: `Failed to fetch students: ${error.message}` }, 500);
  }
});

// Delete student
app.delete("/make-server-c9a813ed/students/:id", async (c) => {
  try {
    const studentId = c.req.param("id");

    if (!studentId) {
      return c.json({ error: "Student ID is required" }, 400);
    }

    const studentKey = `student:${studentId}`;

    // Remove from database
    await kv.del(studentKey);

    // Remove from list
    const studentListKey = "students:list";
    const studentList = await kv.get(studentListKey);
    if (studentList && studentList.ids) {
      studentList.ids = studentList.ids.filter(id => id !== studentId);
      await kv.set(studentListKey, studentList);
    }

    return c.json({ success: true, message: "Student deleted successfully" });
  } catch (error) {
    console.error("Delete student error:", error);
    return c.json({ error: `Failed to delete student: ${error.message}` }, 500);
  }
});

Deno.serve(app.fetch);
