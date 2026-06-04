import React, { useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

// Register Chart.js components globally
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [view, setView] = useState('auth');
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [currentUser, setCurrentUser] = useState(null);
  const [currentLog, setCurrentLog] = useState(null);
  const [adminRecords, setAdminRecords] = useState([]);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Authentication failed');

      if (data.redirect === 'admin') {
        setView('admin');
        fetchAdminRecords();
      } else {
        setCurrentUser(data.user);
        setCurrentLog(data.log);
        setView('intern');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleClockOut = async () => {
    try {
      const res = await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser._id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setCurrentLog(data.log);
      alert('Clock-out processed successfully.');
    } catch (err) {
      alert(err.message);
    }
  };

  const fetchAdminRecords = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/records`);
      const data = await res.json();
      setAdminRecords(data);
    } catch (err) {
      console.error('Failed to sync administrative reports:', err);
    }
  };

  const logoutSystem = () => {
    setView('auth');
    setCurrentUser(null);
    setCurrentLog(null);
    setFormData({ name: '', email: '', phone: '' });
    setError('');
  };

  // =========================================================================
  // CHART DATA COMPILATION LOGIC
  // =========================================================================
  const activeCount = adminRecords.filter(r => r.logoutTime.includes('Active')).length;
  const completedCount = adminRecords.length - activeCount;

  const statusDoughnutData = {
    labels: ['Active Now', 'Shift Completed'],
    datasets: [{
      data: [activeCount, completedCount],
      backgroundColor: ['#10b981', '#6366f1'],
      borderWidth: 1,
    }],
  };

  const dateCounts = adminRecords.reduce((acc, current) => {
    acc[current.date] = (acc[current.date] || 0) + 1;
    return acc;
  }, {});

  const sortedDates = Object.keys(dateCounts).sort();

  const attendanceBarData = {
    labels: sortedDates.length ? sortedDates : ['No Data'],
    datasets: [{
      label: 'Intern Check-Ins',
      data: sortedDates.length ? sortedDates.map(d => dateCounts[d]) : [0],
      backgroundColor: '#4f46e5',
      borderRadius: 6,
    }],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
  };

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col justify-between font-sans">
      <header className="bg-indigo-600 text-white shadow p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-tight">Intern Portal Stack MVP</h1>
          <span className="bg-indigo-700 text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded text-indigo-200">
            CRA Ecosystem
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 flex-grow w-full flex items-center justify-center">
        {error && <div className="fixed top-4 right-4 bg-red-100 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm shadow-md">{error}</div>}

        {/* VIEW 1: ACCESS LOGIN SCREEN */}
        {view === 'auth' && (
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full border border-slate-100">
            <h2 className="text-2xl font-bold text-slate-800 text-center mb-1">Punch Card Access</h2>
            <p className="text-slate-400 text-xs text-center mb-6">Access internal workspace or administrative parameters.</p>
            <form onSubmit={handleAuth} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Email ID</label>
                <input type="email" id="email" value={formData.email} onChange={handleInputChange} required className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500" placeholder="admin@company.com" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Full Name</label>
                <input type="text" id="name" value={formData.name} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Phone Number</label>
                <input type="tel" id="phone" value={formData.phone} onChange={handleInputChange} className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500" placeholder="9876543210" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl py-3 text-sm transition shadow-md">Authenticate & Punch In</button>
            </form>
          </div>
        )}

        {/* VIEW 2: INTERN DASHBOARD */}
        {view === 'intern' && currentUser && (
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full border border-slate-100 text-center">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">✓</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Session Connected</h2>
            <p className="text-slate-400 text-sm mb-6">Welcome, <span className="font-semibold text-slate-700">{currentUser.name}</span></p>

            <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left space-y-2 text-sm border border-slate-100">
              <div className="flex justify-between"><span className="text-slate-400">Date:</span> <span className="font-mono text-slate-700">{currentLog?.date}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Clocked In:</span> <span className="font-mono text-emerald-600 font-medium">{currentLog?.loginTime}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Clocked Out:</span> <span className="font-mono text-slate-600">{currentLog?.logoutTime || "Active Session"}</span></div>
            </div>

            <button onClick={handleClockOut} disabled={!!currentLog?.logoutTime} className={`w-full font-semibold rounded-xl py-3 text-sm shadow transition ${currentLog?.logoutTime ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-rose-500 hover:bg-rose-600 text-white'}`}>
              Clock Out Workday
            </button>
            <button onClick={logoutSystem} className="w-full border border-slate-200 text-slate-500 font-semibold rounded-xl py-3 text-sm mt-3 hover:bg-slate-50 transition">Disconnect Gateway</button>
          </div>
        )}

        {/* VIEW 3: ADMINISTRATIVE REPORT PANEL */}
        {view === 'admin' && (
          <div className="w-full space-y-6">
            <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Master Attendance Hub</h2>
                <p className="text-xs text-slate-400">Real-time analytical data aggregation framework</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button onClick={fetchAdminRecords} className="flex-1 sm:flex-initial bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 text-xs font-semibold rounded-xl transition">Refresh Data</button>
                <button onClick={logoutSystem} className="flex-1 sm:flex-initial bg-rose-50 hover:bg-rose-100 text-rose-600 px-4 py-2 text-xs font-semibold rounded-xl transition">Exit Engine</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-2xl shadow-md border border-slate-100 md:col-span-2 flex flex-col justify-between h-64">
                <div>
                  <h3 className="text-sm font-bold text-slate-700">Attendance Volume Trends</h3>
                  <p className="text-[11px] text-slate-400 mb-2">Total intern punch-ins tracking per distinct date</p>
                </div>
                <div className="flex-grow relative min-h-0">
                  <Bar data={attendanceBarData} options={barOptions} />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-md border border-slate-100 flex flex-col justify-between h-64">
                <div>
                  <h3 className="text-sm font-bold text-slate-700">Workforce Distribution</h3>
                  <p className="text-[11px] text-slate-400 mb-2">Proportion of active users vs completed logs today</p>
                </div>
                <div className="flex-grow flex items-center justify-center min-h-0">
                  <div className="w-36 h-36">
                    <Doughnut data={statusDoughnutData} options={{ maintainAspectRatio: false }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Detailed Registry Log Entries</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-sm text-slate-500">
                  <thead className="text-xs text-slate-700 bg-slate-50 uppercase font-semibold">
                    <tr>
                      <th className="p-4">Intern Record</th>
                      <th className="p-4">Contact Phone</th>
                      <th className="p-4 text-center">Date</th>
                      <th className="p-4">Login Time</th>
                      <th className="p-4">Logout Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {adminRecords.length === 0 ? (
                      <tr><td colSpan="5" className="p-8 text-center text-xs text-slate-400">No records found.</td></tr>
                    ) : (
                      adminRecords.map((row, i) => (
                        <tr key={i} className="hover:bg-slate-50/50 transition text-slate-600">
                          <td className="p-4">
                            <div className="font-semibold text-slate-800">{row.name}</div>
                            <div className="text-xs text-slate-400 font-mono">{row.email}</div>
                          </td>
                          <td className="p-4 text-xs font-mono">{row.phone}</td>
                          <td className="p-4 text-center text-xs font-medium">{row.date}</td>
                          <td className="p-4 text-xs font-mono font-medium text-emerald-600">{row.loginTime}</td>
                          <td className="p-4 text-xs font-mono">
                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${row.logoutTime.includes('Active') ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                              {row.logoutTime}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-slate-400 py-4 border-t border-slate-100 bg-white">
        &copy; 2026 Enterprise Operations Control Panel.
      </footer>
    </div>
  );
}

export default App;