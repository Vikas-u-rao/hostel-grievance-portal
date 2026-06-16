import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import StatsCards from '../components/StatsCards';
import ComplaintForm from '../components/ComplaintForm';
import ComplaintTable from '../components/ComplaintTable';

export default function StudentDashboard() {
    const { user } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [toast, setToast] = useState('');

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

    const handleComplaintAdded = (complaint) => {
        setComplaints(prev => [complaint, ...prev]);
        setShowForm(false);
        showToast('Complaint submitted successfully!');
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this complaint?')) return;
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
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">My Dashboard</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Student ID: {user?.student_id}</p>
                    </div>
                    <button onClick={() => setShowForm(!showForm)} className="btn-primary">
                        {showForm ? 'Cancel' : '+ New Complaint'}
                    </button>
                </div>

                <StatsCards stats={stats} />

                {showForm && (
                    <div className="card">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Submit a Complaint</h3>
                        <ComplaintForm onComplaintAdded={handleComplaintAdded} />
                    </div>
                )}

                <div className="card">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">My Complaints</h3>
                    {loading ? (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading...</div>
                    ) : (
                        <ComplaintTable
                            complaints={complaints}
                            isAdmin={false}
                            onDelete={handleDelete}
                            detailBasePath="/complaint"
                        />
                    )}
                </div>
            </main>
        </div>
    );
}
