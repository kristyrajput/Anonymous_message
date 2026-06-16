import {z} from "zod"
// when user is sign up check email passowrd username
// username validation check , export for further use

// username ek hi value no need for object then
export const usernameValidation=
z.string()
.min(2,"username must be atleast of 2 characters")
.max(20,"username must be atmost 20 characters")
// .regex(,"username must not contain special characters")

export const signUpSchema=z.object({
    username:usernameValidation,
    email:z.string().email({message:"Invalid email address"}),
    password:z.string().min(6,{message:"password must be atleast 6 characters"})
    
})
