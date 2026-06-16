import { auth } from "@/auth"
import dbConnect from "@/lib/dbConnect"
import UserModel from "@/model/User"
import { User } from "next-auth"
export async function POST(request: Request) {
    await dbConnect()
    // currently logged in user
    const session = await auth()
    const user: User = session?.user
    if (!session || !session.user) {
        return Response.json({
            success: false,
            message: " not authtenticated"
        }, { status: 401 })
    }
    const userId = user._id
    const { acceptMessages } = await request.json()
    try {
        const updatedUser = await UserModel.findByIdAndUpdate(userId,
            { isAcceptingMessages: acceptMessages },
            { new: true }
        )
        if (!updatedUser) {
            return Response.json({
                success: false,
                message: "failed to update user status for accepting messages"
            }, { status: 401 })
        }
        return Response.json({
            success: true,
            message: "message acceptance status updated successfully", updatedUser
        },
            { status: 200 })

    } catch (error) {
        console.error("failed to update user status to accept messages")
        return Response.json(
            {
                success: false,
                message: "failed to update user status for accepting messages"
            }, { status: 500 }
        )
    }

}


export async function GET(request: Request) {
    await dbConnect();
    const session = await auth()
    // console.log(session)
    const user : User = session?.user
    if (!session || !session.user) {
        // console.log("i m here ")
        return Response.json(
            {
                
                success: false,
                message: "not authenticated"
            },
            { status: 401 }
        )
    }

    const userId = user._id;
    try {
        const foundUser = await UserModel.findById(userId)
        if (!foundUser) {
            return Response.json({
                success: false,
                message: "failed to found the user"
            }, { status: 404 })

        }
        return Response.json({
            success: true,
            isAcceptingMessages: foundUser.isAcceptingMessages
        }, { status: 200 })

    } catch(error){
        console.error("failed to update user status to accept messages")
        return Response.json(
            {
                success: false,
                message: "error in getting message acceptance error"
            }, { status: 500 }
        )
    }

}
