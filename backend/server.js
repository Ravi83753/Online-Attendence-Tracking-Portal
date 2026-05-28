const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const { User, Attendance } = require('./models/Schemas')

const app = express()

app.use(cors())
app.use(express.json())

const connectDB = async () => {
    let mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        try {
            console.log('⚡ No MONGO_URI specified. Initializing in-memory MongoDB server...');
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            mongoUri = mongoServer.getUri();
            console.log(`🍃 In-Memory MongoDB Server started dynamically at: ${mongoUri}`);
        } catch (err) {
            console.warn('⚠️ Failed to start in-memory MongoDB. Falling back to local default.', err.message);
            mongoUri = 'mongodb://127.0.0.1:27017/attendanceDB';
        }
    }

    try {
        await mongoose.connect(mongoUri);
        console.log('🍃 MongoDB connected successfully.');
        
        // Auto-seed a default admin user for convenience if they don't exist
        const adminEmail = 'admin@company.com';
        let adminUser = await User.findOne({ email: adminEmail });
        if (!adminUser) {
            await User.create({
                name: 'System Admin',
                email: adminEmail,
                phone: 9999999999,
                role: 'admin'
            });
            console.log(`👤 Seeded Default Admin User: ${adminEmail}`);
        }
    } catch (err) {
        console.error('❌ Database connection error:', err);
    }
};

connectDB();

const getTodayDateStr = () => new Date().toISOString().split('T')[0]

app.post('/api/login', async (req, res) => {
    const { name, email, phone } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required." });

    try {
        let user = await User.findOne({ email: email.toLowerCase() });

        // Auto-register new interns dynamically for MVP testing convenience
        if (!user) {
            if (!name || !phone) return res.status(400).json({ message: "Registration requires Name and Phone." });
            user = await User.create({ name, email: email.toLowerCase(), phone, role: 'intern' });
        }

        if (user.role === 'admin') {
            return res.json({ redirect: 'admin', user });
        }

        // Intern Attendance Logic
        const today = getTodayDateStr();
        let log = await Attendance.findOne({ userId: user.id, date: today });

        if (!log) {
            log = await Attendance.create({
                userId: user.id,
                date: today,
                loginTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            });
        }

        res.json({ redirect: 'intern', user, log });
    } catch (err) {
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// 2. CLOCK-OUT ROUTE
app.post('/api/logout', async (req, res) => {
    const { userId } = req.body;
    const today = getTodayDateStr();

    try {
        let log = await Attendance.findOne({ userId, date: today });
        if (log && !log.logoutTime) {
            log.logoutTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            await log.save();
            return res.json({ log });
        }
        res.status(400).json({ message: "No active login log found or already clocked out today." });
    } catch (err) {
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// 3. ADMIN READ ALL RECORDS ROUTE
app.get('/api/admin/records', async (req, res) => {
    try {
        const logs = await Attendance.find().populate('userId', 'name email phone');
        const formattedLogs = logs.map(log => ({
            name: log.userId?.name || "Deleted User",
            email: log.userId?.email || "N/A",
            phone: log.userId?.phone || "N/A",
            date: log.date,
            loginTime: log.loginTime,
            logoutTime: log.logoutTime || "Active (Not Clocked Out)"
        }));
        res.json(formattedLogs);
    } catch (err) {
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on port ${PORT}`));