import { connectDB } from "@/dbConfig/dbConfig";
import { NextRequest, NextResponse } from "next/server";
import bcryptjs from "bcryptjs";
import User from "@/models/user.models";
import jwt from "jsonwebtoken";

connectDB();

export async function GET(request: NextRequest) {
    try {
        const reqBody = await request.json();
        const { email, password } = reqBody;
        const user = await User.findOne(email);
        if(!user){
            return NextResponse.json(
                {error: "User does not exist"},
                {status: 400}
            );
        }
        // check if the given password matches the one stored in the database
        const validPassword = await bcryptjs.compare(password, user.password);
        if(validPassword==false){
            return NextResponse.json(
                {error: "Invalid password"},
                {status: 400}
            );
        }

        // create payload for the JWT access token
        const tokenData = {
            id: user._id,
            username: user.username,
            email: user.email
        }

        // create token
        const token = jwt.sign(tokenData, process.env.TOKEN_SECRET!, {expiresIn: "1d"});
        const response = NextResponse.json({
            message: "Login successful",
            success: true,
        });

        // setting the JWT in the client's cookie after successful login
        response.cookies.set("token", token, {
            httpOnly: true
        });

        return response;
    } catch (error: any) {
        return NextResponse.json(
            {error: error.message},
            {status: 500}
        );
    }
}