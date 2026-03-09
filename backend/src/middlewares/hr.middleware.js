export function hrOnly(req, res, next) {
  // Only this email is allowed
  if (req.user.email !== "softtech9641@gmail.com") {
    return res.status(403).json({
      error: "Access denied. HR only."
    });
  }
  next();
}
