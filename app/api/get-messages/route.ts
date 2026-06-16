import { auth } from "@/auth"
import dbConnect from "@/lib/dbConnect"
import UserModel from "@/model/User"
import { User } from "next-auth"
import mongoose from "mongoose"
export async function GET(request:Request){
    await dbConnect()
    const session=await auth()
    const user : User=session?.user 
    if(!session || !session.user){
        console.log("fuckkkk")
        return Response.json({
            success: false,
            message: "not authenticated"
        },{status: 401})
    }
    const userId=new mongoose.Types.ObjectId(user._id)
    try{
        const user=await UserModel.aggregate([
            { $match:{_id:userId}},
            { $unwind : '$messages'},
            { $sort: {'messages.createdAt':-1}},
            { $group:{_id:'$_id', messages:{$push:"$messages"}}}
        ])
        if(!user || user.length==0){
           return Response.json({
            success: false,
            message: "user not found"
        },{status: 401})
        }
        return Response.json({
            success: true,
            messages: user[0].messages
        },{status: 200})

    } catch(error){
        return Response.json({
            success: false,
            message: "error in getting the messages"
        },{status: 500})

    }

}