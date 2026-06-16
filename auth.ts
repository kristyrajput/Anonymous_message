import NextAuth from "next-auth"
import authConfig from "@/auth.config"
import bcrypt from "bcryptjs"; // Use bcryptjs
import dbConnect from "@/lib/dbConnect"
import UserModel from "@/model/User"
import { AuthError } from "@/lib/AuthError"
import Credentials from "next-auth/providers/credentials"

export const { handlers, auth, signIn, signOut } = NextAuth({

    ...authConfig,

    providers: [
        Credentials({
            credentials: {
                
                identifier: { label: "Email", type: "text" },
                password: { label: "Password", type: "password" }
            },
            // custom method for authorization
            async authorize(credentials:any):Promise<any> {
                await dbConnect()
                    try{
                        const user = await UserModel.findOne({
                            $or:[
                                {email: credentials?.identifier},
                                {username: credentials?.identifier}

                            ]

                    })
                    if(!user) throw new AuthError("no user found with this email or username")
                    if(!user.isVerified)  throw new AuthError("verify ur account first before login")
                   const isPasswordCorrect= await  bcrypt.compare(credentials?.password as string ,user.password)  
                   if(isPasswordCorrect) return user
                   else throw new AuthError("your password is not correct")  

                    } catch(error:any){
                        throw new AuthError(error.message)

                    }
            }

        })
    ],
    callbacks: {
        async session({ session, token }) {
            if (token) {
                session.user._id = token._id;
                session.user.isVerified = token.isVerified
                session.user.isAcceptingMessages = token.isAcceptingMessages
                session.user.username = token.username
            }
            return session
        },
        async jwt({ token, user }) {
            if (user) {
                token._id = user._id?.toString() // obj id to string id
                token.isVerified = user.isVerified;
                token.isAcceptingMessages = user.isAcceptingMessages;
                token.username = user.username;

            }
            return token
        }


    },
    pages: {
    signIn: '/sign-in',
  },
    

    session: {
        strategy: "jwt"
    },
    secret: process.env.AUTH_SECRET,



})