import mongoose  from "mongoose";

const userSchema = mongoose.Schema({
    username : {
        type: String,
        required: [true, 'Please enter your username'],
        maxLength: [30, 'Username cannot exceed 30 characters'],
    },
    password: {
        type: String,
        required: [true, 'Please enter your password'],
        minLength: [6, 'Your password must be longer than 6 characters'],
        maxLength: [15, 'Your password cannot exceed 15 characters']
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    verifyToken: String,
    verifyTokenExpiry: Date,
    forgotPasswordToken: String,
    forgotPasswordTokenExpiry: Date,
    role: {
        type: String,
        default: 'user',
    },
}, {timestamps: true});

// we can pass "User" here as well, because it will ultimately be converted to 
// its plural and lowercased automatically
// but for consistency, here we're using "users" in both places
const User = mongoose.models.users || mongoose.model("users", userSchema);
export default User;