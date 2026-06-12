const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const { pool } = require("../config/database");

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

// POST /api/auth/register
router.post(
  "/register",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
    body("name").trim().notEmpty(),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password, name } = req.body;
    try {
      const hashed = await bcrypt.hash(password, 12);
      const { rows } = await pool.query(
        "INSERT INTO users (email, password, name) VALUES ($1,$2,$3) RETURNING id, email, name",
        [email, hashed, name]
      );
      res.status(201).json({ token: signToken(rows[0]), user: rows[0] });
    } catch (err) {
      if (err.code === "23505") return res.status(409).json({ error: "Email already registered" });
      next(err);
    }
  }
);

// POST /api/auth/login
router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    try {
      const { rows } = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
      const user = rows[0];
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const { password: _, ...safeUser } = user;
      res.json({ token: signToken(safeUser), user: safeUser });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/me
router.get("/me", require("../middleware/auth"), async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, email, name, created_at FROM users WHERE id=$1",
      [req.user.id]
    );
    rows[0] ? res.json(rows[0]) : res.status(404).json({ error: "User not found" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
