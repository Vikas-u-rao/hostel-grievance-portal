export default function StatsCards({ stats }) {
    const cards = [
        { label: 'Total',       value: stats.total,      color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800' },
        { label: 'Pending',     value: stats.pending,    color: 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800' },
        { label: 'In Progress', value: stats.inProgress, color: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800' },
        { label: 'Resolved',    value: stats.resolved,   color: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800' }
    ];

    return (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {cards.map((card) => (
                <div key={card.label} className={`rounded-xl border p-4 text-center ${card.color}`}>
                    <p className="text-3xl font-bold">{card.value}</p>
                    <p className="text-sm font-medium mt-1">{card.label}</p>
                </div>
            ))}
        </div>
    );
}
