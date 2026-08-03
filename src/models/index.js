/**
 * Central model loader — imports every model and defines all associations.
 * Import from here (e.g. `const { User, Student } = require('../models')`)
 * instead of importing individual model files directly.
 */
const User = require('./user.model');
const Student = require('./student.model');
const Staff = require('./staff.model');
const Room = require('./room.model');
const RoomAllocation = require('./roomAllocation.model');
const Fee = require('./fee.model');
const Invoice = require('./invoice.model');
const Complaint = require('./complaint.model');
const Notice = require('./notice.model');
const RefreshToken = require('./refreshToken.model');
const MessSchedule = require('./messSchedule.model');
const Notification = require('./notification.model');

// ── Associations ────────────────────────────────────────────────

// User ↔ Student
User.hasOne(Student, { foreignKey: 'userId', as: 'studentProfile' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Room ↔ Student (roomId on Student)
Room.hasMany(Student, { foreignKey: 'roomId', as: 'residents' });
Student.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });

// Room ↔ RoomAllocation ↔ Student
Room.hasMany(RoomAllocation, { foreignKey: 'roomId', as: 'allocations' });
RoomAllocation.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });

Student.hasMany(RoomAllocation, { foreignKey: 'studentId', as: 'allocations' });
RoomAllocation.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Student ↔ Fee
Student.hasMany(Fee, { foreignKey: 'studentId', as: 'fees' });
Fee.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Fee ↔ Invoice
Fee.hasOne(Invoice, { foreignKey: 'feeId', as: 'invoice' });
Invoice.belongsTo(Fee, { foreignKey: 'feeId', as: 'fee' });

// Student ↔ Complaint
Student.hasMany(Complaint, { foreignKey: 'studentId', as: 'complaints' });
Complaint.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Room ↔ Complaint
Room.hasMany(Complaint, { foreignKey: 'roomId', as: 'complaints' });
Complaint.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });

// User ↔ Notice
User.hasMany(Notice, { foreignKey: 'postedBy', as: 'postedNotices' });
Notice.belongsTo(User, { foreignKey: 'postedBy', as: 'poster' });

// User ↔ RefreshToken
User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User ↔ Notification
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
  User,
  Student,
  Staff,
  Room,
  RoomAllocation,
  Fee,
  Invoice,
  Complaint,
  Notice,
  RefreshToken,
  MessSchedule,
  Notification,
};
