require('dotenv').config();
const mongoose = require('mongoose');
const Bin = require('./models/Bin').default;

// MongoDB Connection String
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ghmc-waste-db';

const hyderabadBins = [
    // 3 Full Bins
    {
        location: { lat: 17.3616, lng: 78.4747, address: "Charminar, Old City" },
        status: 'full',
        fillLevel: 95,
        wasteType: 'wet'
    },
    {
        location: { lat: 17.4435, lng: 78.3772, address: "Hitech City, Cyber Towers" },
        status: 'full',
        fillLevel: 90,
        wasteType: 'dry'
    },
    {
        location: { lat: 17.4399, lng: 78.4983, address: "Secunderabad Railway Station" },
        status: 'full',
        fillLevel: 88,
        wasteType: 'wet'
    },
    // 7 Empty Bins
    {
        location: { lat: 17.4126, lng: 78.4397, address: "Banjara Hills, Road No 1" },
        status: 'empty',
        fillLevel: 25,
        wasteType: 'dry'
    },
    {
        location: { lat: 17.4311, lng: 78.4073, address: "Jubilee Hills Check Post" },
        status: 'empty',
        fillLevel: 30,
        wasteType: 'wet'
    },
    {
        location: { lat: 17.4401, lng: 78.3489, address: "Gachibowli Stadium" },
        status: 'empty',
        fillLevel: 10,
        wasteType: 'dry'
    },
    {
        location: { lat: 17.4933, lng: 78.4017, address: "Kukatpally Housing Board" },
        status: 'empty',
        fillLevel: 15,
        wasteType: 'wet'
    },
    {
        location: { lat: 17.4483, lng: 78.3915, address: "Madhapur, Inorbit Mall" },
        status: 'empty',
        fillLevel: 45,
        wasteType: 'dry'
    },
    {
        location: { lat: 17.4447, lng: 78.4664, address: "Begumpet Airport Zone" },
        status: 'empty',
        fillLevel: 20,
        wasteType: 'wet'
    },
    {
        location: { lat: 17.4239, lng: 78.4738, address: "Tank Bund, Hussain Sagar" },
        status: 'empty',
        fillLevel: 5,
        wasteType: 'dry'
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB for Seeding...');

        // Clear existing data
        await Bin.deleteMany({});
        console.log('Cleared existing bins.');

        // Insert new data
        await Bin.insertMany(hyderabadBins);
        console.log(`Seeded ${hyderabadBins.length} bins successfully!`);

        mongoose.connection.close();
        console.log('Connection closed.');
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDB();
