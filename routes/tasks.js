const express = require('express');
const db = require('../config/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Create new task
router.post('/create', authenticate, (req, res) => {
  const { title, project_id, assignee_id } = req.body;
  if (!(title && project_id && assignee_id)) {
    return res.status(400).json({ error: 'Title, project_id and assignee_id required' });
  }
  db.query(
    'INSERT INTO tasks (title, project_id, assignee_id, status) VALUES (?, ?, ?, ?)',
    [title, project_id, assignee_id, 'pending'],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Task created', taskId: result.insertId });
    }
  );
});

// Add comment
router.post('/comment', authenticate, (req, res) => {
  const { task_id, comment } = req.body;
  if (!(task_id && comment)) return res.status(400).json({ error: 'task_id and comment required' });

  db.query(
    'INSERT INTO comments (task_id, user_id, comment) VALUES (?, ?, ?)',
    [task_id, req.user.id, comment],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      // Emit via socket.io handled in server.js
      req.app.get('io').emit('newComment', { task_id, user_id: req.user.id, comment });
      res.json({ message: 'Comment added' });
    }
  );
});

module.exports = router;