import { connectDB } from "@/dbConfig/dbConfig";
import User from "@/models/user.models";
import bcryptjs from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/utils/mailer";

connectDB();

export async function POST(request: NextRequest){
    try {
        const reqBody = await request.json();
        const {username, email, password} = reqBody;
        const user = await User.findOne({email});  
        // if user with same email already exists in database,
        // return error message with appropriate message
        if(user){
            return NextResponse.json(
                {error: "Email already exists"},
                {status: 400})
        }

        const salt = await bcryptjs.genSalt(20);
        const hashedPassword = await bcryptjs.hash(password, salt);
        const newUser = new User({
            username,
            email,
            hashedPassword
        });
        const savedUser = await newUser.save();

        // send verification email
        await sendEmail({email, emailType: "VERIFY", userId: savedUser._id})
        
        return NextResponse.json({
            message: "User created successfully",
            success: true,
            savedUser
        });
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        );
    }
}