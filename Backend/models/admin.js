const db = require('../config/db');
const bcrypt = require('bcryptjs');

class Admin {
    static async create(adminData) {
        // Create a new admin with hashed password
        const hashedPassword = await bcrypt.hash(adminData.password, 12);
        const role = adminData.role && ['super_admin','moderator'].includes(adminData.role)
            ? adminData.role
            : 'moderator';
        const isActive = adminData.is_active !== undefined ? adminData.is_active : true;

        const [result] = await db.execute(
            'INSERT INTO admins (username, email, password, role, is_active) VALUES (?, ?, ?, ?, ?)',
            [adminData.username, adminData.email, hashedPassword, role, isActive ? 1 : 0]
        );
        return result.insertId;
    }
    static async findByEmail(email) {
        const [rows] = await db.execute('SELECT * FROM admins WHERE email = ?', [email]);
        return rows[0];
    }

    static async getByIdSafe(id) {
        const [rows] = await db.execute(
            'SELECT id, username, email, role, created_at FROM admins WHERE id = ?',
            [id]
        );
        return rows[0];
    }

    static async findByIdWithPassword(id) {
        const [rows] = await db.execute('SELECT * FROM admins WHERE id = ?', [id]);
        return rows[0];
    }

    static async updatePassword(id, newPassword) {
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        const [result] = await db.execute(
            'UPDATE admins SET password = ? WHERE id = ?',
            [hashedPassword, id]
        );
        return result.affectedRows;
    }
}

module.exports = Admin;