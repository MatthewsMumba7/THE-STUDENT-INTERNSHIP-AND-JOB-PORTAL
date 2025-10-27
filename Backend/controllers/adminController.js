// Backend/controllers/adminController.js
const db = require('../config/db');

const adminController = {
  // =============================
  // 📊 GET /api/admin/summary
  // =============================
  getSummary: async (req, res) => {
    try {
      const [[{ total: students }]] = await db.execute(
        'SELECT COUNT(*) as total FROM students'
      );
      const [[{ total: employers }]] = await db.execute(
        'SELECT COUNT(*) as total FROM employers'
      );
      const [[{ total: verifiedEmployers }]] = await db.execute(
        'SELECT COUNT(*) as total FROM employers WHERE is_verified = 1'
      );
      const [[{ total: applications }]] = await db.execute(
        'SELECT COUNT(*) as total FROM applications'
      );
      const [[{ total: activeJobs }]] = await db.execute(
        'SELECT COUNT(*) as total FROM internships WHERE is_active = 1'
      );

      res.json({
        students,
        employers,
        verifiedEmployers,
        applications,
        activeJobs,
      });
    } catch (error) {
      console.error('Admin.getSummary error:', error);
      res.status(500).json({ error: 'Failed to get summary' });
    }
  },

  // =============================
  // 👥 GET /api/admin/users
  // =============================
  getUsers: async (req, res) => {
    try {
      const [students] = await db.execute(`
        SELECT id, name AS fullName, email, 'student' AS role,
               NULL AS verified, COALESCE(is_active, 1) AS active
        FROM students
      `);

      const [employers] = await db.execute(`
        SELECT id, company_name AS fullName, email, 'employer' AS role,
               COALESCE(is_verified, 0) AS verified, COALESCE(is_active, 1) AS active
        FROM employers
      `);

      const [admins] = await db.execute(`
        SELECT id, username AS fullName, email, 'admin' AS role,
               NULL AS verified, COALESCE(is_active, 1) AS active
        FROM admins
      `);

      const unified = [
        ...students.map((s) => ({ ...s, source: 'students' })),
        ...employers.map((e) => ({ ...e, source: 'employers' })),
        ...admins.map((a) => ({ ...a, source: 'admins' })),
      ];

      res.json(unified);
    } catch (error) {
      console.error('Admin.getUsers error:', error);
      res.status(500).json({ error: 'Failed to load users' });
    }
  },

  // =============================
  // 🔄 PUT /api/admin/users/:role/:id/active
  // body: { active: true/false }
  // =============================
  toggleUserActive: async (req, res) => {
    try {
      const { role, id } = req.params;
      const { active } = req.body;
      const isActiveValue = active ? 1 : 0;

      const tableMap = {
        student: 'students',
        employer: 'employers',
        admin: 'admins',
      };
      const table = tableMap[role];

      if (!table) {
        return res.status(400).json({ error: 'Invalid user role' });
      }

      const [result] = await db.execute(
        `UPDATE ${table} SET is_active = ? WHERE id = ?`,
        [isActiveValue, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: `${role} not found` });
      }

      res.json({ message: `${role} ${active ? 'activated' : 'deactivated'}` });
    } catch (error) {
      console.error('Admin.toggleUserActive error:', error);
      res.status(500).json({ error: 'Failed to toggle user active' });
    }
  },

  // =============================
  // 🧾 PUT /api/admin/users/employer/:id/verify
  // body: { verified: true/false }
  // =============================
  toggleEmployerVerification: async (req, res) => {
    try {
      const { id } = req.params;
      const { verified } = req.body;
      const verifiedValue = verified ? 1 : 0;

      const [result] = await db.execute(
        'UPDATE employers SET is_verified = ? WHERE id = ?',
        [verifiedValue, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Employer not found' });
      }

      res.json({ message: `Employer ${verified ? 'verified' : 'unverified'}` });
    } catch (error) {
      console.error('Admin.toggleEmployerVerification error:', error);
      res.status(500).json({ error: 'Failed to toggle employer verification' });
    }
  },

  // =============================
  // 💼 GET /api/admin/jobs
  // =============================
  getJobs: async (req, res) => {
    try {
      const [rows] = await db.execute(`
        SELECT i.id, i.title, i.company, i.location,
               COALESCE(i.is_active, 1) AS is_active,
               DATE_FORMAT(i.deadline, '%Y-%m-%d') AS deadline,
               i.employer_id
        FROM internships i
        ORDER BY i.created_at DESC
      `);

      res.json(rows);
    } catch (error) {
      console.error('Admin.getJobs error:', error);
      res.status(500).json({ error: 'Failed to load jobs' });
    }
  },

  // =============================
  // 🔄 PUT /api/admin/jobs/:id/active
  // body: { is_active: true/false }
  // =============================
  toggleJobActive: async (req, res) => {
    try {
      const { id } = req.params;
      const { is_active } = req.body;
      const val = is_active ? 1 : 0;

      const [result] = await db.execute(
        'UPDATE internships SET is_active = ? WHERE id = ?',
        [val, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Job not found' });
      }

      res.json({ message: `Job ${val ? 'activated' : 'deactivated'}` });
    } catch (error) {
      console.error('Admin.toggleJobActive error:', error);
      res.status(500).json({ error: 'Failed to update job status' });
    }
  },
};

module.exports = adminController;
