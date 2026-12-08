const User = require("../models/userModel");
const bcrypt = require("bcrypt");

module.exports.login = async (req, res, next) => {
  try {
    const username = typeof req.body.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!username || !password) {
      return res.status(400).json({ status: false, msg: "Username and password are required." });
    }
    const user = await User.findOne({ username });
    if (!user)
      return res.status(401).json({ msg: "Incorrect username or password.", status: false });
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      return res.status(401).json({ msg: "Incorrect username or password.", status: false });
    const safeUser = user.toObject();
    delete safeUser.password;
    return res.json({ status: true, user: safeUser });
  } catch (ex) {
    next(ex);
  }
};

module.exports.register = async (req, res, next) => {
  try {
    const username = typeof req.body.username === "string" ? req.body.username.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ status: false, msg: "Username must be 3 to 20 characters." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return res.status(400).json({ status: false, msg: "Enter a valid email address." });
    }
    if (password.length < 8) {
      return res.status(400).json({ status: false, msg: "Password must be at least 8 characters." });
    }
    const usernameCheck = await User.findOne({ username });
    if (usernameCheck)
      return res.status(409).json({ msg: "Username already used.", status: false });
    const emailCheck = await User.findOne({ email });
    if (emailCheck)
      return res.status(409).json({ msg: "Email already used.", status: false });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      username,
      password: hashedPassword,
    });
    const safeUser = user.toObject();
    delete safeUser.password;
    return res.status(201).json({ status: true, user: safeUser });
  } catch (ex) {
    if (ex.code === 11000) {
      const field = Object.keys(ex.keyPattern || {})[0];
      const label = field === "email" ? "Email" : "Username";
      return res.status(409).json({ status: false, msg: `${label} already used.` });
    }
    next(ex);
  }
};

module.exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ _id: { $ne: req.params.id } }).select([
      "email",
      "username",
      "avatarImage",
      "_id",
    ]);
    return res.json(users);
  } catch (ex) {
    next(ex);
  }
};

module.exports.setAvatar = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const avatarImage = req.body.image;
    const userData = await User.findByIdAndUpdate(
      userId,
      {
        isAvatarImageSet: true,
        avatarImage,
      },
      { new: true }
    );
    if (!userData) return res.status(404).json({ msg: "User not found." });
    return res.json({
      isSet: userData.isAvatarImageSet,
      image: userData.avatarImage,
    });
  } catch (ex) {
    next(ex);
  }
};

module.exports.logOut = (req, res, next) => {
  try {
    if (!req.params.id) return res.json({ msg: "User id is required " });
    onlineUsers.delete(req.params.id);
    return res.status(200).send();
  } catch (ex) {
    next(ex);
  }
};
