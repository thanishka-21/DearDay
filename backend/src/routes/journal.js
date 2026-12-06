
const express = require("express");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const db = require("../config/database");

const router = express.Router();

function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
}

function toMySQLDate(value) {
  const date = value ? new Date(value) : new Date();

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid entry date.");
  }

  return date.toISOString().slice(0, 19).replace("T", " ");
}

function formatEntry(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    mood: row.mood,
    date: row.entry_date,
    updatedAt: row.updated_at,
    favorite: Boolean(row.favorite),
  };
}

// GET all entries for logged-in user
router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM journal_entries
       WHERE user_id = ?
       ORDER BY entry_date DESC`,
      [req.userId]
    );

    res.json({
      success: true,
      entries: rows.map(formatEntry),
    });
  } catch (error) {
    console.error("Get journal error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load journal entries.",
    });
  }
});

// CREATE entry
router.post("/", authenticate, async (req, res) => {
  try {
    const {
      id,
      title = "",
      content = "",
      mood,
      date,
      favorite = false,
    } = req.body;

    if (typeof title !== "string" || typeof content !== "string" || !mood) {
      return res.status(400).json({
        success: false,
        message: "Invalid journal entry.",
      });
    }

    const entryId = id || randomUUID();
    const entryDate = toMySQLDate(date);

    await db.execute(
      `INSERT INTO journal_entries
       (id, user_id, title, content, mood, entry_date, updated_at, favorite)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [
        entryId,
        req.userId,
        title.trim(),
        content.trim(),
        mood,
        entryDate,
        favorite ? 1 : 0,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Journal entry saved.",
      id: entryId,
    });
  } catch (error) {
    console.error("Create journal error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to save journal entry.",
    });
  }
});

// UPDATE entry
router.put("/:id", authenticate, async (req, res) => {
  try {
    const { title, content, mood, date, favorite } = req.body;

    const [rows] = await db.execute(
      "SELECT * FROM journal_entries WHERE id = ? AND user_id = ?",
      [req.params.id, req.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found.",
      });
    }

    const old = rows[0];

    await db.execute(
      `UPDATE journal_entries
       SET title = ?, content = ?, mood = ?, entry_date = ?,
           favorite = ?, updated_at = NOW()
       WHERE id = ? AND user_id = ?`,
      [
        title !== undefined ? title : old.title,
        content !== undefined ? content : old.content,
        mood !== undefined ? mood : old.mood,
        date !== undefined ? toMySQLDate(date) : old.entry_date,
        favorite !== undefined ? (favorite ? 1 : 0) : old.favorite,
        req.params.id,
        req.userId,
      ]
    );

    res.json({
      success: true,
      message: "Journal entry updated.",
    });
  } catch (error) {
    console.error("Update journal error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update journal entry.",
    });
  }
});

// DELETE entry
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const [result] = await db.execute(
      "DELETE FROM journal_entries WHERE id = ? AND user_id = ?",
      [req.params.id, req.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found.",
      });
    }

    res.json({
      success: true,
      message: "Journal entry deleted.",
    });
  } catch (error) {
    console.error("Delete journal error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to delete journal entry.",
    });
  }
});

module.exports = router;
