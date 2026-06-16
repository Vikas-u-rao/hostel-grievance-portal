import { useEffect, useState } from 'react';
import {
    BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';

const STATUS_COLORS = { Pending: '#f59e0b', 'In Progress': '#6366f1', Resolved: '#22c55e' };
const CATEGORY_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function AnalyticsChart() {
    const { dark } = useTheme();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const gridStroke = dark ? '#374151' : '#f0f0f0';
    const tickFill   = dark ? '#9ca3af' : '#6b7280';
    const tooltipStyle = dark
        ? { backgroundColor: '#1f2937', border: '1px solid #374151', color: '#f3f4f6' }
        : {};

    useEffect(() => {
        api.get('/analytics')
            .then(res => setData(res.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading analytics...</div>;
    if (!data) return null;

    const statusData = Object.entries(data.byStatus).map(([name, value]) => ({ name, value }));
    const categoryData = Object.entries(data.byCategory).map(([name, value]) => ({ name, value }));

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Status Pie */}
                <div className="card">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Complaints by Status</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                            <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                {statusData.map((entry) => (
                                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#cbd5e1'} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={tooltipStyle} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Category Bar */}
                <div className="card">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Complaints by Category</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={categoryData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: tickFill }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: tickFill }} />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {categoryData.map((entry, i) => (
                                    <Cell key={entry.name} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Monthly Trend */}
            <div className="card">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Monthly Complaint Trend (Last 6 Months)</h3>
                <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={data.monthlyTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                        <XAxis dataKey="month" tick={{ fontSize: 12, fill: tickFill }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: tickFill }} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
