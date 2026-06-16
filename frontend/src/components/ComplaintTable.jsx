import { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

const PRIORITY_STYLES = {
    Low:    'bg-gray-100 text-gray-600',
    Medium: 'bg-blue-100 text-blue-700',
    High:   'bg-orange-100 text-orange-700',
    Urgent: 'bg-red-100 text-red-700 font-semibold'
};

function PriorityBadge({ priority }) {
    const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${style}`}>
            {priority || 'Medium'}
        </span>
    );
}

export default function ComplaintTable({ complaints, isAdmin, onStatusChange, onDelete, detailBasePath }) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    const filtered = complaints.filter((c) => {
        const term = search.toLowerCase();
        const matchSearch = !term || c.room_number.toLowerCase().includes(term) || c.description.toLowerCase().includes(term);
        const matchStatus = !statusFilter || c.status === statusFilter;
        const matchCategory = !categoryFilter || c.category === categoryFilter;
        const matchPriority = !priorityFilter || c.priority === priorityFilter;
        return matchSearch && matchStatus && matchCategory && matchPriority;
    });

    return (
        <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <input
                    type="text"
                    placeholder="Search complaints..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="input sm:max-w-xs"
                />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input sm:max-w-[160px] bg-white dark:bg-gray-700">
                    <option value="">All Statuses</option>
                    {['Pending', 'In Progress', 'Resolved'].map(s => <option key={s}>{s}</option>)}
                </select>
                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="input sm:max-w-[150px] bg-white dark:bg-gray-700">
                    <option value="">All Priorities</option>
                    {['Low', 'Medium', 'High', 'Urgent'].map(p => <option key={p}>{p}</option>)}
                </select>
                {isAdmin && (
                    <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input sm:max-w-[160px] bg-white dark:bg-gray-700">
                        <option value="">All Categories</option>
                        {['Electrical', 'Plumbing', 'WiFi', 'Other'].map(c => <option key={c}>{c}</option>)}
                    </select>
                )}
                <span className="text-sm text-gray-500 self-center">
                    {filtered.length} result{filtered.length !== 1 ? 's' : ''}
                </span>
            </div>

            {/* Table */}
            {filtered.length === 0 ? (
                <div className="text-center py-12 text-gray-500">No complaints found.</div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Date</th>
                                {isAdmin && <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Student ID</th>}
                                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Room</th>
                                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Category</th>
                                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Priority</th>
                                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Status</th>
                                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
                            {filtered.map((c) => (
                                <tr key={c._id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                    <td className="px-4 py-3 whitespace-nowrap text-gray-500 dark:text-gray-400">
                                        {new Date(c.createdAt).toLocaleDateString()}
                                    </td>
                                    {isAdmin && <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{c.student_id}</td>}
                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{c.room_number}</td>
                                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{c.category}</td>
                                    <td className="px-4 py-3">
                                        <PriorityBadge priority={c.priority} />
                                    </td>
                                    <td className="px-4 py-3">
                                        {isAdmin ? (
                                            <select
                                                value={c.status}
                                                onChange={(e) => onStatusChange(c._id, e.target.value)}
                                                className="text-xs border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                            >
                                                {['Pending', 'In Progress', 'Resolved'].map(s => (
                                                    <option key={s}>{s}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <StatusBadge status={c.status} />
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <Link
                                                to={`${detailBasePath}/${c._id}`}
                                                className="text-primary-600 hover:text-primary-800 text-xs font-medium"
                                            >
                                                View
                                            </Link>
                                            <button
                                                onClick={() => onDelete(c._id)}
                                                className="text-red-600 hover:text-red-800 text-xs font-medium"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
