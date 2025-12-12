const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getDB } = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

exports.login = async (req, res) => {
  try {
    console.log('Login attempt:', req.body);
    const { username, password } = req.body;
    const db = getDB(); // Đã dùng getDB() đã sửa

    const users = await db.all(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    console.log('User found:', users.length);

    if (users.length === 0) {
      return res.status(401).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng' });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);

    console.log('Password valid:', validPassword);

    if (!validPassword) {
      return res.status(401).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Đăng nhập thành công',
      token,
      user: {
        id: user.id,
        username: user.username,
        fullname: user.fullname,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    // Bổ sung thông tin lỗi cụ thể để debug
    res.status(500).json({ message: 'Lỗi server trong quá trình đăng nhập', error: error.message });
  }
};

// ... (Các hàm register, getProfile, updateProfile, resetPassword giữ nguyên)
exports.register = async (req, res) => {
    try {
        const { username, password, fullname, email, phone, role } = req.body;
        const db = getDB();
        // ... (Logic kiểm tra user và email đã tồn tại)

        const existingUsers = await db.all(
            'SELECT id FROM users WHERE username = ?',
            [username]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại' });
        }

        const existingEmails = await db.all(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingEmails.length > 0) {
            return res.status(400).json({ message: 'Email đã được sử dụng' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await db.run(
            'INSERT INTO users (username, password, fullname, email, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
            [username, hashedPassword, fullname, email, phone, role || 'nurse']
        );

        res.status(201).json({
            message: 'Đăng ký thành công',
            userId: result.lastID
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const db = getDB();
        const users = await db.all(
            'SELECT id, username, fullname, email, phone, role, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }

        res.json(users[0]);
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const db = getDB();
        const { fullname, email, phone } = req.body;

        const existingEmails = await db.all(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            [email, req.user.id]
        );

        if (existingEmails.length > 0) {
            return res.status(400).json({ message: 'Email đã tồn tại' });
        }

        const result = await db.run(
            'UPDATE users SET fullname = ?, email = ?, phone = ? WHERE id = ?',
            [fullname, email, phone, req.user.id]
        );

        if (result.changes === 0) {
            return res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }

        res.json({ message: 'Cập nhật profile thành công' });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const db = getDB();
        const { oldPassword, newPassword } = req.body;

        const users = await db.all('SELECT password FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }

        const validPassword = await bcrypt.compare(oldPassword, users[0].password);
        if (!validPassword) {
            return res.status(400).json({ message: 'Mật khẩu cũ không đúng' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.run('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);

        res.json({ message: 'Đặt lại mật khẩu thành công' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};