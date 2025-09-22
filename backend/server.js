const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
const uri =
  "mongodb+srv://myuser1901:mypassword123@cluster0.ko8t2cc.mongodb.net/?retryWrites=true&w=majority";
const client = new MongoClient(uri);
let db, issuesCollection, adminsCollection;

async function connectDB() {
  try {
    await client.connect();
    db = client.db("VisionXDB");
    issuesCollection = db.collection("issues");
    adminsCollection = db.collection("admins");

    // ✅ Default admin create karo agar pehle se nahi hai
    const existingAdmin = await adminsCollection.findOne({ username: "admin" });
    if (!existingAdmin) {
      await adminsCollection.insertOne({ username: "admin", password: "1234" });
      console.log("Default admin created: username=admin, password=1234");
    }

    console.log("MongoDB connected!");
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}
connectDB();

/* ---------------- USER APIs ---------------- */
app.get("/issues", async (req, res) => {
  try {
    const issues = await issuesCollection.find({}).toArray();
    res.json(issues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/issues", async (req, res) => {
  try {
    const issue = req.body;
    issue.status = "Pending";
    issue.votes = 0;
    issue.comments = [];
    issue.timestamp = Date.now();
    const result = await issuesCollection.insertOne(issue);
    res.json({ success: true, id: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------- ADMIN APIs ---------------- */

// Admin login
app.post("/admin/login", async (req, res) => {
  const { username, password } = req.body;
  const admin = await adminsCollection.findOne({ username, password });
  if (!admin) {
    return res.json({ success: false, message: "Invalid credentials" });
  }
  res.json({ success: true, message: "Login successful" });
});

// Get all issues
app.get("/admin/issues", async (req, res) => {
  try {
    const issues = await issuesCollection.find({}).toArray();
    res.json(issues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Verify issue (Real/Fake)
app.post("/admin/issues/:id/verify", async (req, res) => {
  try {
    const { status } = req.body; // "Real" or "Fake"
    await issuesCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { verified: status } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle Pending/Resolved
app.post("/admin/issues/:id/toggle", async (req, res) => {
  try {
    const issue = await issuesCollection.findOne({
      _id: new ObjectId(req.params.id),
    });
    const newStatus = issue.status === "Pending" ? "Resolved" : "Pending";
    await issuesCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { status: newStatus } }
    );
    res.json({ success: true, status: newStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Forward to authority
app.post("/admin/issues/:id/forward", async (req, res) => {
  try {
    await issuesCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { forwarded: true, forwardedAt: Date.now() } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
