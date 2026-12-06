const { body, validationResult } = require("express-validator");

function text(field, label) {
  return body(field)
    .exists()
    .withMessage(label + " is required.")
    .bail()
    .isString()
    .withMessage(label + " must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage(label + " is required.");
}

function email() {
  return text("email", "Email")
    .bail()
    .isEmail()
    .withMessage("Enter a valid email address.");
}

function password(field) {
  return body(field)
    .exists()
    .withMessage("Password is required.")
    .bail()
    .isString()
    .withMessage("Password must be text.")
    .bail()
    .custom(
      (value) =>
        value.length >= 8 &&
        /[A-Za-z]/.test(value) &&
        /[0-9]/.test(value) &&
        Buffer.byteLength(value, "utf8") <= 72,
    )
    .withMessage(
      "Password must have at least 8 characters, a letter and a number, and be no more than 72 bytes.",
    );
}

function rejectInvalid(req, res, next) {
  const errors = validationResult(req);

  if (errors.isEmpty()) return next();

  const message = errors.array()[0].msg;

  return res.status(400).json({
    success: false,
    message,
    error: message,
  });
}

function repositoryUrl() {
  return text("url", "Repository URL")
    .bail()
    .matches(/^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/?$/)
    .withMessage("Enter a GitHub URL like https://github.com/owner/repo.")
    .bail()
    .customSanitizer((value) => value.replace(/\/$/, ""));
}

exports.signup = [
  text("name", "Name"),
  text("username", "Username").optional(),
  email(),
  password("password"),
  text("securityAnswer", "Security answer"),
  rejectInvalid,
];

exports.login = [
  email(),
  body("password")
    .isString()
    .withMessage("Password is required.")
    .bail()
    .notEmpty()
    .withMessage("Password is required."),
  rejectInvalid,
];

exports.resetPassword = [
  email(),
  text("securityAnswer", "Security answer"),
  password("newPassword"),
  rejectInvalid,
];

exports.repository = [repositoryUrl(), rejectInvalid];

exports.analysis = [
  repositoryUrl(),
  body("progressId")
    .optional()
    .isString()
    .bail()
    .isUUID()
    .withMessage("Invalid progress ID."),
  rejectInvalid,
];
