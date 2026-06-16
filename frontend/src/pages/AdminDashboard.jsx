import { useEffect, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import StatsCards from '../components/StatsCards';
import ComplaintTable from '../components/ComplaintTable';
import AnalyticsChart from '../components/AnalyticsChart';

export default function AdminDashboard() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState('');
    const [tab, setTab] = useState('complaints'); // 'complaints' | 'analytics'

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    useEffect(() => {
        api.get('/complaints')
            .then(res => setComplaints(res.data.complaints))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const stats = {
        total:      complaints.length,
        pending:    complaints.filter(c => c.status === 'Pending').length,
        inProgress: complaints.filter(c => c.status === 'In Progress').length,
        resolved:   complaints.filter(c => c.status === 'Resolved').length
    };

    const handleStatusChange = async (id, status) => {
        try {
            const res = await api.patch(`/complaints/${id}/status`, { status });
            setComplaints(prev => prev.map(c => c._id === id ? res.data.complaint : c));
            showToast('Status updated.');
        } catch (err) {
            showToast(err.response?.data?.message || 'Update failed.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this complaint and all its comments?')) return;
        try {
            await api.delete(`/complaints/${id}`);
            setComplaints(prev => prev.filter(c => c._id !== id));
            showToast('Complaint deleted.');
        } catch (err) {
            showToast(err.response?.data?.message || 'Delete failed.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <Navbar />

            {toast && (
                <div className="fixed top-4 right-4 z-50 bg-gray-800 dark:bg-gray-700 text-white px-4 py-2 rounded-lg shadow-lg text-sm">
                    {toast}
                </div>
            )}

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Admin Dashboard</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage all hostel complaints</p>
                </div>

                <StatsCards stats={stats} />

                {/* Tab bar */}
                <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
                    {['complaints', 'analytics'].map(t => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`px-4 py-2 text-sm font-medium capitalize transition-colors duration-150 border-b-2 -mb-px ${
                                tab === t
                                    ? 'border-primary-600 text-primary-700 dark:text-primary-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {tab === 'complaints' && (
                    <div className="card">
                        {loading ? (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading...</div>
                        ) : (
                            <ComplaintTable
                                complaints={complaints}
                                isAdmin={true}
                                onStatusChange={handleStatusChange}
                                onDelete={handleDelete}
                                detailBasePath="/admin/complaint"
                            />
                        )}
                    </div>
                )}

                {tab === 'analytics' && <AnalyticsChart />}
            </main>
        </div>
    );
}
