const express = require("express");
const UserRepo = require("../repos/user-repo");
const { asyncHandler } = require("../utils");
const router = express.Router();

// ---------------------------------------------------------------------------
// GET /api/users  — list all users
// ---------------------------------------------------------------------------
router.get(
  "/users",
  asyncHandler(async (req, res) => {
    const users = await UserRepo.find();
    res.status(200).json(users);
  }),
);

// ---------------------------------------------------------------------------
// GET /api/users/:id  — get a single user
// ---------------------------------------------------------------------------
router.get(
  "/users/:id",
  asyncHandler(async (req, res) => {
    const user = await UserRepo.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    res.status(200).json(user);
  }),
);

// ---------------------------------------------------------------------------
// POST /api/users  — create a user  →  201 Created
// ---------------------------------------------------------------------------
router.post(
  "/users",
  asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ error: "username, email, and password are required." });
    }

    const user = await UserRepo.create({ username, email, password });
    res.status(201).json(user);
  }),
);

// ---------------------------------------------------------------------------
// PUT /api/users/:id  — full replacement update
// ---------------------------------------------------------------------------
router.put(
  "/users/:id",
  asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ error: "username, email, and password are required." });
    }

    const user = await UserRepo.update(req.params.id, {
      username,
      email,
      password,
    });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    res.status(200).json(user);
  }),
);

// ---------------------------------------------------------------------------
// PATCH /api/users/:id  — partial update
// ---------------------------------------------------------------------------
router.patch(
  "/users/:id",
  asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;
    const data = {};
    if (username !== undefined) data.username = username;
    if (email !== undefined) data.email = email;
    if (password !== undefined) data.password = password;

    if (Object.keys(data).length === 0) {
      return res
        .status(400)
        .json({ error: "At least one field must be provided." });
    }

    const user = await UserRepo.patch(req.params.id, data);

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    res.status(200).json(user);
  }),
);

// ---------------------------------------------------------------------------
// DELETE /api/users/:id  — delete a user  →  204 No Content
// ---------------------------------------------------------------------------
router.delete(
  "/users/:id",
  asyncHandler(async (req, res) => {
    const deleted = await UserRepo.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "User not found." });
    }

    res.status(204).send();
  }),
);

// ---------------------------------------------------------------------------
// Centralised error handler for this router
// ---------------------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
router.use((err, req, res, _next) => {
  console.error(err);

  // Postgres unique-constraint violation (e.g. duplicate username/email)
  if (err.code === "23505") {
    return res.status(409).json({ error: "Resource already exists." });
  }

  res.status(500).json({ error: "Internal server error." });
});

module.exports = router;
