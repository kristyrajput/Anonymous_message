import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import {z} from "zod"
import { usernameValidation } from "@/app/Schemas/signUpSchema";
// query schema from usernamevalidation to check for any object , variable we have syntax so we do chck that
const UsernameQuerySchema=z.object({
    username: usernameValidation // username should fulfill usernamevalidation
})

// get method agr koi merko username bheje to m usko bta sku check krke ki valid h ya nhi exist krta h ya nhi
// functionality when user type usko pta lg jye ki username available h ya nhi
export async function GET(request:Request){
    await dbConnect()
    try{
        // how to check username 
        // er deal with query parameter
        const {searchParams}=new URL(request.url)
        const queryParam={
            username: searchParams.get('username')
        }
        // validate with zod
        const result=UsernameQuerySchema.safeParse(queryParam) // queryParam has username in it , if safeparsing hui , schema follow hua to value milegi nhi to ni milegi
        console.log(result) // TODO: remove ... .success
        if(!result.success){
            const usernameErrors = result.error.format().username?._errros||[] // result.errors.format m saare errors hote h signup vgera sbke push hote jate h 
             return Response.json(
        {
          success: false,
          message:
            usernameErrors?.length > 0
              ? usernameErrors.join(', ')
              : 'Invalid query parameters',
        },
        { status: 400 }
      );
        }
         const { username } = result.data;

    const existingVerifiedUser = await UserModel.findOne({
      username,
      isVerified: true,
    });

    if (existingVerifiedUser) {
      return Response.json(
        {
          success: false,
          message: 'Username is already taken',
        },
        { status: 200 }
      );
    }

    return Response.json(
      {
        success: true,
        message: 'Username is unique',
      },
      { status: 200 }
    );

    }catch(error){
        console.error("error checking username, error")
        return Response.json({
            success: false,
            message:"error checking username"
        },{status: 500})
    }
}
