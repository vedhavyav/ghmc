import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './AdminDashboard.css';

// Fix for default Leaflet icon issues in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons using DivIcon for colored markers
const createCustomIcon = (color) => {
    return L.divIcon({
        className: 'custom-bin-icon',
        html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.5);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
    });
};

const redIcon = createCustomIcon('#ff4d4d');
const greenIcon = createCustomIcon('#2ecc71');

const AdminDashboard = () => {
    const [bins, setBins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const HYDERABAD_CENTER = [17.3850, 78.4867];

    useEffect(() => {
        fetchBins();
    }, []);

    const fetchBins = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5000/api/bins');
            if (!response.ok) throw new Error('Failed to fetch bins');
            const data = await response.json();
            setBins(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSimulate = async () => {
        if (bins.length === 0) return;

        // Pick a random bin
        const randomIndex = Math.floor(Math.random() * bins.length);
        const randomBin = bins[randomIndex];
        const binId = randomBin._id || randomBin.id;

        try {
            // Optimistic update locally first for instant feedback
            const updatedBins = bins.map((bin) => {
                if ((bin._id || bin.id) === binId) {
                    return { ...bin, fillLevel: 95, status: 'full' };
                }
                return bin;
            });
            setBins(updatedBins);

            // Send update to Backend
            const response = await fetch(`http://localhost:5000/api/bins/${binId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fillLevel: 95,
                    status: 'full'
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to update bin on server');
            }
            // Optional: You could re-fetch bins here to be absolutely sure of state
        } catch (err) {
            console.error(err);
            // Revert on error if needed, or show notification
            alert("Failed to simulate incident!");
            fetchBins(); // Revert to server state
        }
    };

    if (loading) return <div className="loading">Loading Map Data...</div>;
    if (error) return <div className="error">Error: {error}</div>;

    return (
        <div className="flex h-screen w-screen bg-gray-50 overflow-hidden font-sans">
            {/* Sidebar - Government Style */}
            <aside className="w-72 bg-slate-900 text-slate-50 flex flex-col shadow-2xl z-20">
                <div className="p-6 border-b border-slate-700 bg-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-lg">G</div>
                        <div>
                            <h1 className="text-lg font-bold leading-tight">GHMC Command</h1>
                            <p className="text-xs text-slate-400 uppercase tracking-wider">Waste Management</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 flex-1 overflow-y-auto">
                    <div className="mb-8">
                        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Live Monitoring</h2>
                        <div className="space-y-3">
                            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                <span className="text-slate-400 text-sm block mb-1">Total Bins</span>
                                <span className="text-3xl font-bold text-white">{bins.length}</span>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg border-l-4 border-red-500">
                                <span className="text-slate-400 text-sm block mb-1">Critical Status (Full)</span>
                                <span className="text-3xl font-bold text-red-500">{bins.filter(b => b.fillLevel > 80).length}</span>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg border-l-4 border-emerald-500">
                                <span className="text-slate-400 text-sm block mb-1">Normal Operation</span>
                                <span className="text-3xl font-bold text-emerald-500">{bins.filter(b => b.fillLevel <= 80).length}</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Controls</h2>
                        <button
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/50"
                            onClick={handleSimulate}
                        >
                            <span className="animate-pulse">●</span> Simulate Incident
                        </button>
                    </div>
                </div>

                <div className="p-4 bg-slate-950 text-xs text-slate-500 border-t border-slate-800 flex justify-between items-center">
                    <span>System Status: Online</span>
                    <a href="/driver" className="text-blue-400 hover:text-blue-300">View Driver App →</a>
                </div>
            </aside>

            {/* Main Map Area */}
            <main className="flex-1 relative bg-white">
                <div className="absolute top-4 right-4 z-[1000] bg-white/90 backdrop-blur px-4 py-2 rounded shadow border border-gray-200 text-sm font-medium text-gray-600">
                    Live Feed • Hyderabad Region
                </div>

                <MapContainer center={HYDERABAD_CENTER} zoom={13} scrollWheelZoom={true} className="h-full w-full outline-none">
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" // Changing to CartoDB Light for cleaner look
                    />
                    {bins.map((bin) => (
                        <Marker
                            key={bin._id || bin.id}
                            position={[bin.location.lat, bin.location.lng]}
                            icon={bin.fillLevel > 80 ? redIcon : greenIcon}
                        >
                            <Popup>
                                <div className="p-2 min-w-[200px]">
                                    <h3 className="font-bold text-gray-800 mb-2 border-b pb-1">{bin.location.address}</h3>
                                    <div className="space-y-1 text-sm text-gray-600">
                                        <div className="flex justify-between">
                                            <span>Status:</span>
                                            <span className={`font-semibold ${bin.status === 'full' ? 'text-red-500' : 'text-green-500'}`}>
                                                {bin.status?.toUpperCase() || 'UNKNOWN'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Type:</span>
                                            <span className="capitalize">{bin.wasteType}</span>
                                        </div>
                                    </div>

                                    <div className="mt-3">
                                        <div className="flex justify-between text-xs mb-1 text-gray-500">
                                            <span>Fill Level</span>
                                            <span>{bin.fillLevel}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-500 ${bin.fillLevel > 80 ? 'bg-red-500' : 'bg-green-500'}`}
                                                style={{ width: `${bin.fillLevel}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </main>
        </div>
    );
};

export default AdminDashboard;
