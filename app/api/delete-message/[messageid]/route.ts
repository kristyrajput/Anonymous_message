import { auth } from "@/auth"
import dbConnect from "@/lib/dbConnect"
import UserModel from "@/model/User"
import { User } from "next-auth"


export async function DELETE(
 request: Request,
 { params }: { params: Promise<{ messageid: string }> }
) {
    const { messageid } = await params;
    await dbConnect()
    const session=await auth()
    const user : User=session?.user 
    if(!session || !session.user){
        return Response.json({
            success: false,
            message: "not authenticated"
        },{status: 401})
    }
// documents goes in array messages and every document has id
    try{
        const updateResult=await UserModel.updateOne(
            {_id: user._id},
           {$pull : {messages:{_id:messageid}}}
        )
        if(updateResult.modifiedCount==0){
            return Response.json(
                {
                    success:false,
                    message:'already deleted or not found message'
                },{status:401}
            )
        }
        return Response.json({
            success: true,
            message:"Message deletled"
        },{status:200})
    } catch(error){
        return Response.json(
                {
                    success:false,
                    message:'Error deleting messages'
                },{status:500}
            )

    }
}