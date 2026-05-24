import nodemailer from "nodemailer";

const getTransporter = () => {
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    
    if (!smtpUser || !smtpPass) {
        console.error("SMTP configuration is missing. Please set SMTP_USER and SMTP_PASS environment variables.");
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: parseInt(process.env.SMTP_PORT || "587"),
        secure: false,
        auth: {
            user: smtpUser,
            pass: smtpPass,
        },
    });
};

export const sendVerificationEmail = async (email: string, token: string) => {
    const transporter = getTransporter();
    if (!transporter) {
        console.error("Cannot send verification email: SMTP not configured");
        return false;
    }

    const verificationUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/verify-email?token=${token}`;
    const fromEmail = process.env.FROM_EMAIL || process.env.SMTP_USER || "noreply@example.com";
    const appName = process.env.APP_NAME || "Learning Platform";

    console.log(`Sending verification email to: ${email}`);

    const mailOptions = {
        from: `"${appName}" <${fromEmail}>`,
        to: email,
        subject: "Verify your email",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333;">Hello!</h2>
                <p>Thank you for registering. Please verify your email by clicking the button below:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${verificationUrl}" 
                       style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                        Verify Email
                    </a>
                </div>
                <p style="color: #666; font-size: 12px;">If the button doesn't work, you can copy and paste the following link into your browser:</p>
                <p style="color: #666; font-size: 12px; word-break: break-all;">${verificationUrl}</p>
                <p style="color: #666; font-size: 12px;">This link will expire after 24 hours.</p>
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Verification email sent successfully to ${email}`);
        return true;
    } catch (error: any) {
        console.error("Error sending verification email:", error.message || error);
        if (error.response) {
            console.error("SMTP Error Response:", error.response);
        }
        return false;
    }
};

export const sendPasswordResetEmail = async (email: string, token: string) => {
    const transporter = getTransporter();
    if (!transporter) {
        console.error("Cannot send password reset email: SMTP not configured");
        return false;
    }

    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password?token=${token}`;
    const fromEmail = process.env.FROM_EMAIL || process.env.SMTP_USER || "noreply@example.com";
    const appName = process.env.APP_NAME || "Learning Platform";

    console.log(`Sending password reset email to: ${email}`);

    const mailOptions = {
        from: `"${appName}" <${fromEmail}>`,
        to: email,
        subject: "Reset Password",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333;">Reset Password</h2>
                <p>You have requested to reset your password. Please click the button below to reset your password:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" 
                       style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                        Reset Password
                    </a>
                </div>
                <p style="color: #666; font-size: 12px;">If the button doesn't work, you can copy and paste the following link into your browser:</p>
                <p style="color: #666; font-size: 12px; word-break: break-all;">${resetUrl}</p>
                <p style="color: #666; font-size: 12px;">This link will expire after 1 hour.</p>
                <p style="color: #999; font-size: 12px;">If you did not request a password reset, please ignore this email.</p>
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Password reset email sent successfully to ${email}`);
        return true;
    } catch (error: any) {
        console.error("Error sending password reset email:", error.message || error);
        if (error.response) {
            console.error("SMTP Error Response:", error.response);
        }
        return false;
    }
};




