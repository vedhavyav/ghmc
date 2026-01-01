import { useState, useEffect } from 'react';

const DriverView = () => {
    const [bins, setBins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchBins();
    }, []);

    const fetchBins = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5000/api/bins');
            if (!response.ok) throw new Error('Failed to fetch bins');
            const data = await response.json();
            // Filter only full bins
            setBins(data.filter(bin => bin.status === 'full' || bin.fillLevel > 80));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCollectWaste = async (id) => {
        try {
            // Optimistic update
            setBins(currentBins => currentBins.filter(bin => (bin._id || bin.id) !== id));

            const response = await fetch(`http://localhost:5000/api/bins/${id}/collect`, {
                method: 'POST',
            });

            if (!response.ok) {
                // Revert if failed (simplified: just refetch)
                fetchBins();
                throw new Error('Failed to collect waste');
            }
        } catch (err) {
            console.error(err);
            alert('Error collecting waste');
        }
    };

    if (loading) return <div className="flex h-screen items-center justify-center text-xl font-bold text-gray-600">Loading Tasks...</div>;
    if (error) return <div className="flex h-screen items-center justify-center text-red-500 font-bold">{error}</div>;

    return (
        <div className="min-h-screen bg-gray-100 p-4 pb-20 font-sans">
            <header className="mb-6 bg-blue-600 p-4 rounded-xl shadow-lg text-white">
                <h1 className="text-2xl font-bold">Driver Tasks</h1>
                <p className="opacity-90 mt-1">{bins.length} bins to collect</p>
            </header>

            <div className="space-y-4">
                {bins.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        <p className="text-lg">No full bins assigned.</p>
                        <p className="text-sm">Great job! All clean.</p>
                    </div>
                ) : (
                    bins.map((bin) => (
                        <div key={bin._id || bin.id} className="bg-white rounded-xl shadow-md overflow-hidden border-l-4 border-red-500 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-lg font-bold text-gray-800 leading-tight pr-2">
                                        {bin.location.address}
                                    </h3>
                                    <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wide">
                                        {bin.wasteType}
                                    </span>
                                </div>
                                <div className="mt-4 flex flex-col gap-3">
                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                        <div
                                            className="bg-red-600 h-2.5 rounded-full"
                                            style={{ width: `${bin.fillLevel}%` }}
                                        ></div>
                                    </div>
                                    <div className="text-xs text-gray-500 flex justify-between">
                                        <span>Fill Level: {bin.fillLevel}%</span>
                                        <span>Status: Full</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleCollectWaste(bin._id || bin.id)}
                                    className="mt-5 w-full bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-bold py-3 px-4 rounded-lg shadow transition-colors duration-200 flex items-center justify-center gap-2 text-lg"
                                >
                                    <span>✓</span> Collect Waste
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Simple Bottom Nav for demo navigation back to Admin */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 flex justify-around items-center text-xs text-gray-600 shadow-md z-50">
                <a href="/" className="flex flex-col items-center gap-1 p-2 hover:text-blue-600">
                    <span className="text-xl">📊</span>
                    Admin
                </a>
                <a href="/driver" className="flex flex-col items-center gap-1 p-2 text-blue-600 font-bold">
                    <span className="text-xl">🚛</span>
                    Driver
                </a>
            </div>
        </div>
    );
};

export default DriverView;
