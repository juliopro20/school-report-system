// backend/src/utils/gradeCalculator.js
exports.calculateGrade = (mark) => {
  if (mark >= 80) return "A";
  if (mark >= 60) return "B";
  if (mark >= 40) return "C";
  return "D";
};

exports.calculateAverage = (marks) => {
  if (marks.length === 0) return 0;
  const sum = marks.reduce((acc, m) => acc + m.mark, 0);
  return parseFloat((sum / marks.length).toFixed(2));
};