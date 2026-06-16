import dbConnect from '@/lib/dbConnect'
import UserModel from '@/model/User'
import bcrypt from 'bcryptjs'
import { sendVerificationEmail } from '@/helpers/sendVerificationEmail'

export async function POST(request: Request){
    await dbConnect();
    try{
        const{username, email,password}=await request.json()
        // is any user with username and verified there
        const existingUserVerifiedByUsername=await UserModel.findOne({
            username,
            isVerified:true
        })
        if(existingUserVerifiedByUsername){
            return Response.json({
                success: false, 
                message: "username is already taken"
            } , { status : 400})
        }
        // user there 
        const existingUserByEmail= await UserModel.findOne({email})

        const verifyCode=Math.floor(100000+Math.random()*900000).toString()
        if(existingUserByEmail){
            if(existingUserByEmail.isVerified){
                return Response.json({
                    success:false,
                    message:"user alreday exists with this email"
                },{status:400})
            }
            else{
                const hashedPassword=await bcrypt.hash(password,10)
                // overwriting the password only 
                // user exissts maybe forget the passowrd
                existingUserByEmail.password=hashedPassword;
                existingUserByEmail.verifyCode=verifyCode;
                existingUserByEmail.verifyCodeExpiry=new Date(Date.now()+3600000)
                await existingUserByEmail.save()
            }
        }
        else {
            // new user entering so register in database
            const hashedPassword=await bcrypt.hash(password,10)
            const expiryDate=new Date()// abhi ki date
            expiryDate.setHours(expiryDate.getHours()+1)

            const newUser=new UserModel({
                username,
                email,
                password:hashedPassword,
                verifyCode,
                verifyCodeExpiry:expiryDate,
                isVerified:false,
                isAcceptingMessages:true,
                messages:[]
            })
            await newUser.save()
        }
        // sending the verification email
        // emailresponse . success milta h 
        const emailResponse=await sendVerificationEmail(
            email,
            username,
            verifyCode
        )
        if(!emailResponse.success){
            return Response.json({
                success:false,
                message:emailResponse.message

            },{status:500})
        }
        return Response.json({
            success:true,
            message:"user registered successfully verify ur email now"

        },{status:201})

    } catch(error){
        console.error('Error resgistering user', error)
        return Response.json(
        {
            succes:false,message:"error registering user"
        },
       {
          status:500
       })
    }
}