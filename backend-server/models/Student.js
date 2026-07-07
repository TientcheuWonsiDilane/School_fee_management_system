import mongoose from 'mongoose';

// The structural blueprint for a single student document
const StudentSchema = new mongoose.Schema({
    matricule: {
        type: String,
        required: true,
        unique: true, // Prevents two students from having the same ID
        trim: true
    },
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    studentClass: {
        type: String,
        required: true
    },
    totalFees: {
        type: Number,
        required: true
    },
    feesPaid: {
        type: Number,
        default: 0 // Starts at 0 when registered
    },
    dateRegistered: {
        type: Date,
        default: Date.now // Automatically sets the current date
    }
});

// Mongoose will automatically turn "Student" into a collection named "students" in MongoDB Atlas
const Student = mongoose.model("Student", StudentSchema);
export default Student;