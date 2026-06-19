import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { email } = await request.json();

    const user = await UserModel.findOne({ email });

    if (!user) {
      return Response.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 }
      );
    }

    const resetCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    user.resetPasswordCode = resetCode;
    user.resetPasswordCodeExpiry = new Date(
      Date.now() + 3600000
    ); // 1 hour

    await user.save();

    const emailResponse = await sendVerificationEmail(
      email,
      user.username,
      resetCode
    );

    if (!emailResponse.success) {
      return Response.json(
        {
          success: false,
          message: "Failed to send reset email",
        },
        { status: 500 }
      );
    }

    return Response.json(
      {
        success: true,
        message: "Reset code sent to email",
      },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Error sending reset code",
      },
      { status: 500 }
    );
  }
}