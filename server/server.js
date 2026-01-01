require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Bin = require('./models/Bin').default;

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ghmc-waste-db';

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB connection error:', err));

// Routes

// GET /api/bins - Get all bins
app.get('/api/bins', async (req, res) => {
    try {
        const bins = await Bin.find();
        res.json(bins);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/bins/:id/collect - Reset bin status
app.post('/api/bins/:id/collect', async (req, res) => {
    try {
        const { id } = req.params;
        const bin = await Bin.findById(id);

        if (!bin) {
            return res.status(404).json({ message: 'Bin not found' });
        }

        bin.fillLevel = 0;
        bin.status = 'empty';
        await bin.save();

        res.json({ message: 'Bin collected successfully', bin });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT /api/bins/:id - Update bin details (Simulate IoT Data)
app.put('/api/bins/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { fillLevel, status } = req.body;

        const bin = await Bin.findByIdAndUpdate(
            id,
            { fillLevel, status },
            { new: true } // Return the updated document
        );

        if (!bin) {
            return res.status(404).json({ message: 'Bin not found' });
        }

        res.json(bin);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
