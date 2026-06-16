import { useState } from 'react';

export default function StarRating({ onSubmit, loading }) {
    const [hovered, setHovered] = useState(0);
    const [selected, setSelected] = useState(0);

    const labels = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very Good', 5: 'Excellent' };
    const active = hovered || selected;

    return (
        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl">
            <p className="text-sm font-semibold text-green-800 dark:text-green-300 mb-2">
                Rate the resolution of your complaint
            </p>
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                    <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHovered(star)}
                        onMouseLeave={() => setHovered(0)}
                        onClick={() => setSelected(star)}
                        className="text-2xl transition-transform hover:scale-110 focus:outline-none"
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                    >
                        <span className={star <= active ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}>
                            {star <= active ? '\u2605' : '\u2606'}
                        </span>
                    </button>
                ))}
                {active > 0 && (
                    <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">{labels[active]}</span>
                )}
            </div>
            {selected > 0 && (
                <button
                    onClick={() => onSubmit(selected)}
                    disabled={loading}
                    className="mt-3 btn-primary text-sm"
                >
                    {loading ? 'Submitting...' : 'Submit Rating'}
                </button>
            )}
        </div>
    );
}
