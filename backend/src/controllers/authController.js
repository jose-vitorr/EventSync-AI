const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { generateToken } = require('../utils/jwt');

/**
 * Registro de novo usuário
 */
const register = async (req, res) => {
  try {
    const { name, email, password, city, role } = req.body;

    // Validações básicas
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nome, email e senha são obrigatórios'
      });
    }

    // Verificar se email já existe
    db.get('SELECT id FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao verificar email',
          error: err.message
        });
      }

      if (user) {
        return res.status(400).json({
          success: false,
          message: 'Email já cadastrado'
        });
      }

      // Hash da senha
      const hashedPassword = await bcrypt.hash(password, 10);

      // Inserir usuário
      const sql = `
        INSERT INTO users (name, email, password, city, role)
        VALUES (?, ?, ?, ?, ?)
      `;
      
      db.run(sql, [name, email, hashedPassword, city || null, role || 'user'], function(err) {
        if (err) {
          return res.status(500).json({
            success: false,
            message: 'Erro ao criar usuário',
            error: err.message
          });
        }

        // Buscar usuário criado
        db.get('SELECT id, name, email, city, role, rating FROM users WHERE id = ?', [this.lastID], (err, newUser) => {
          if (err) {
            return res.status(500).json({
              success: false,
              message: 'Erro ao buscar usuário criado'
            });
          }

          // Gerar token
          const token = generateToken({
            id: newUser.id,
            email: newUser.email,
            role: newUser.role
          });

          res.status(201).json({
            success: true,
            message: 'Usuário criado com sucesso',
            data: {
              user: newUser,
              token
            }
          });
        });
      });
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro no servidor',
      error: error.message
    });
  }
};

/**
 * Login de usuário
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validações
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email e senha são obrigatórios'
      });
    }

    // Buscar usuário
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao buscar usuário',
          error: err.message
        });
      }

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Email ou senha incorretos'
        });
      }

      // Verificar senha
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Email ou senha incorretos'
        });
      }

      // Gerar token
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role
      });

      // Remover senha do retorno
      delete user.password;

      res.json({
        success: true,
        message: 'Login realizado com sucesso',
        data: {
          user,
          token
        }
      });
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro no servidor',
      error: error.message
    });
  }
};

/**
 * Buscar perfil do usuário logado
 */
const getProfile = (req, res) => {
  const userId = req.user.id;

  db.get(
    'SELECT id, name, email, city, role, rating, created_at FROM users WHERE id = ?',
    [userId],
    (err, user) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao buscar perfil',
          error: err.message
        });
      }

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      res.json({
        success: true,
        data: user
      });
    }
  );
};

module.exports = {
  register,
  login,
  getProfile
};