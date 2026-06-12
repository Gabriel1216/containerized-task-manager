const router = require("express").Router();
const { body, param, query, validationResult } = require("express-validator");
const { pool } = require("../config/database");
const auth = require("../middleware/auth");

router.use(auth);

// GET /api/tasks
router.get(
  "/",
  [
    query("status").optional().isIn(["todo", "in_progress", "done"]),
    query("priority").optional().isIn(["low", "medium", "high"]),
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { status, priority, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const conditions = ["user_id = $1"];
    const params = [req.user.id];

    if (status)   { params.push(status);   conditions.push(`status = $${params.length}`); }
    if (priority) { params.push(priority); conditions.push(`priority = $${params.length}`); }

    try {
      const where = conditions.join(" AND ");
      const [{ rows: tasks }, { rows: [{ count }] }] = await Promise.all([
        pool.query(
          `SELECT * FROM tasks WHERE ${where} ORDER BY created_at DESC LIMIT $${params.length+1} OFFSET $${params.length+2}`,
          [...params, limit, offset]
        ),
        pool.query(`SELECT COUNT(*) FROM tasks WHERE ${where}`, params),
      ]);
      res.json({ tasks, total: parseInt(count), page: +page, limit: +limit });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/tasks/:id
router.get("/:id", param("id").isUUID(), async (req, res, next) => {
  if (!validationResult(req).isEmpty()) return res.status(400).json({ error: "Invalid ID" });
  try {
    const { rows } = await pool.query(
      "SELECT * FROM tasks WHERE id=$1 AND user_id=$2",
      [req.params.id, req.user.id]
    );
    rows[0] ? res.json(rows[0]) : res.status(404).json({ error: "Task not found" });
  } catch (err) { next(err); }
});

// POST /api/tasks
router.post(
  "/",
  [
    body("title").trim().isLength({ min: 1, max: 255 }),
    body("description").optional().trim(),
    body("status").optional().isIn(["todo", "in_progress", "done"]),
    body("priority").optional().isIn(["low", "medium", "high"]),
    body("due_date").optional().isISO8601(),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { title, description, status = "todo", priority = "medium", due_date } = req.body;
    try {
      const { rows } = await pool.query(
        `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [req.user.id, title, description, status, priority, due_date || null]
      );
      res.status(201).json(rows[0]);
    } catch (err) { next(err); }
  }
);

// PATCH /api/tasks/:id
router.patch(
  "/:id",
  [
    param("id").isUUID(),
    body("title").optional().trim().isLength({ min: 1, max: 255 }),
    body("status").optional().isIn(["todo", "in_progress", "done"]),
    body("priority").optional().isIn(["low", "medium", "high"]),
    body("due_date").optional().isISO8601(),
  ],
  async (req, res, next) => {
    if (!validationResult(req).isEmpty()) return res.status(400).json({ error: "Validation failed" });

    const fields = ["title", "description", "status", "priority", "due_date"];
    const updates = [];
    const params = [req.params.id, req.user.id];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        params.push(req.body[f]);
        updates.push(`${f} = $${params.length}`);
      }
    });

    if (!updates.length) return res.status(400).json({ error: "No fields to update" });
    updates.push(`updated_at = NOW()`);

    try {
      const { rows } = await pool.query(
        `UPDATE tasks SET ${updates.join(", ")} WHERE id=$1 AND user_id=$2 RETURNING *`,
        params
      );
      rows[0] ? res.json(rows[0]) : res.status(404).json({ error: "Task not found" });
    } catch (err) { next(err); }
  }
);

// DELETE /api/tasks/:id
router.delete("/:id", param("id").isUUID(), async (req, res, next) => {
  if (!validationResult(req).isEmpty()) return res.status(400).json({ error: "Invalid ID" });
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM tasks WHERE id=$1 AND user_id=$2",
      [req.params.id, req.user.id]
    );
    rowCount ? res.status(204).send() : res.status(404).json({ error: "Task not found" });
  } catch (err) { next(err); }
});

// GET /api/tasks/stats/summary
router.get("/stats/summary", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT status, COUNT(*) AS count FROM tasks WHERE user_id=$1 GROUP BY status`,
      [req.user.id]
    );
    const summary = { todo: 0, in_progress: 0, done: 0 };
    rows.forEach(({ status, count }) => { summary[status] = parseInt(count); });
    res.json({ ...summary, total: Object.values(summary).reduce((a, b) => a + b, 0) });
  } catch (err) { next(err); }
});

module.exports = router;
