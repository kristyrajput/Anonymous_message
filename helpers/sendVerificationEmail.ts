import { resend } from '@/lib/Resend'
import VerificationEmail from '@/emails/VerificationEmail'
import { ApiResponse } from '@/types/ApiResponse'
import { error } from 'console'

export async function sendVerificationEmail(
    email: string,
    username: string,
    verifyCode: string,

): Promise<ApiResponse> {
    try {

        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: email,
            subject: ' Mystery Message | Verification Code',
            react: VerificationEmail({username,otp:verifyCode}),
        });
        return { success: true, message: "Verification Email sent successful" }

    } catch (emailError: any) {
        console.error(emailError, "error sending verification email")
        return { success: false, message: "failed to send  verification email" }
    }
}