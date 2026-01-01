import { Schema, model } from 'mongoose';

const binSchema = new Schema({
    location: {
        lat: {
            type: Number,
            required: true
        },
        lng: {
            type: Number,
            required: true
        },
        address: {
            type: String,
            required: true
        }
    },
    status: {
        type: String,
        enum: ['full', 'empty'],
        default: 'empty'
    },
    fillLevel: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    wasteType: {
        type: String,
        enum: ['wet', 'dry'],
        required: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for 'id' to hide '_id' if preferred, or just to have 'id' available
binSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

export default model('Bin', binSchema);
