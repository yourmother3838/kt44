import User from "../models/user.js";
import passwordService from "../service/passwordService.js";
import tokenService from "../service/tokenService.js";
import fileService from "../service/fileService.js";

class AuthController {
  async register(req, res) {
    try {
      const { firstName, lastName, email, password } = req.body;

      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ message: "Заполните все поля" });
      }

      const candidate = await User.findOne({ email });

      if (candidate) {
        return res.status(400).json({ message: "Email занят" });
      }

      const hashPassword = await passwordService.hashPassword(password);

      const user = await User.create({
        firstName,
        lastName,
        email,
        password: hashPassword,
      });

      const token = tokenService.generateToken(user._id);

      return res.status(201).json({
        token,
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Ошибка при регистрации" });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email и пароль обязательны" });
      }

      const user = await User.findOne({ email }).select("+password");

      if (!user) {
        return res.status(400).json({ message: "Неверные данные" });
      }

      const ok = await passwordService.comparePassword(password, user.password);

      if (!ok) {
        return res.status(400).json({ message: "Неверные данные" });
      }

      const token = tokenService.generateToken(user._id);

      return res.json({
        token,
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Ошибка при авторизации" });
    }
  }

  async getMe(req, res) {
    try {
      const { _id, firstName, lastName, email, avatar } = req.user;
      return res.json({ id: _id, firstName, lastName, email, avatar });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Ошибка получения профиля" });
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.user._id;
      const { firstName, lastName, email } = req.body;
      const updates = {};

      if (firstName) updates.firstName = firstName;
      if (lastName) updates.lastName = lastName;

      if (email && email !== req.user.email) {
        const candidate = await User.findOne({ email });
        if (candidate) {
          return res.status(400).json({ message: "Этот email уже занят" });
        }
        updates.email = email;
      }

      if (req.files && req.files.avatar) {
        const avatarPath = await fileService.saveFile(req.files.avatar);
        updates.avatar = avatarPath.slice(1);
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: updates },
        { new: true }
      );

      return res.json({
        id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Ошибка при обновлении профиля" });
    }
  }
}

export default new AuthController();
