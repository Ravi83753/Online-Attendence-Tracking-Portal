const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: Number, required: true },
    role: { type: String, enum: ['intern', 'admin'], default: 'intern' }
})

const AttendanceSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    loginTime: { type: String, required: true },
    logoutTime: { type: String, required: false },
    totalHours: { type: Number, required: false }
})

module.exports = {
    User: mongoose.model('User', UserSchema),
    Attendance: mongoose.model('Attendance', AttendanceSchema)
}