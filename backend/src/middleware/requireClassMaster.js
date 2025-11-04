// backend/src/middleware/requireClassMaster.js
exports.requireClassMaster = (req, res, next) => {
  if (req.user.role !== 'class_master') {
    return res.status(403).json({ error: 'Class Master access required' });
  }
  next();
};