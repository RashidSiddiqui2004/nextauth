import nodemailer from 'nodemailer';
import User from "@/models/user.models";
import bcryptjs from 'bcryptjs';

// Updates the user document with the verification or reset token and expiry.
async function updateUserWithToken({userId, emailType, token}: any) {
    try { 
        if (emailType === "VERIFY") { 
            await User.findByIdAndUpdate(userId, 
                {verifyToken: token, verifyTokenExpiry: Date.now() + 3600000}
            );
        } else if (emailType === "RESET"){
            await User.findByIdAndUpdate(userId, 
                {forgotPasswordToken: token, forgotPasswordTokenExpiry: Date.now() + 3600000})
        }
    } catch(error: any){
        throw new Error(error.message);
    }
}

export const sendEmail = async({ email, emailType, userId }:any) => {
    try { 
        const hashedToken = await bcryptjs.hash(userId.toString(), 10)

        updateUserWithToken({userId, emailType, token: hashedToken});
        
        var transport = nodemailer.createTransport({
            host: "sandbox.smtp.mailtrap.io",
            port: parseInt(process.env.SMTP_PORT!),
            auth: {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASSWORD 
            }
        });

        const mailOptions = {
            from: 'rashidsiddiqui@gmail.com',
            to: email,
            subject: emailType === "VERIFY" ? "Verify your email" : "Reset your password",
            html: `<p>Click <a href="${process.env.DOMAIN}/verifyemail?token=${hashedToken}">here</a> to ${emailType === "VERIFY" ? "verify your email" : "reset your password"}
            or copy and paste the link below in your browser. <br> ${process.env.DOMAIN}/verifyemail?token=${hashedToken}
            </p>`
        }
        const mailresponse = await transport.sendMail(mailOptions);
        return mailresponse;
    } catch (error:any) {
        throw new Error(error.message);
    }
}