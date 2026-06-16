"use client"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"
import React, { useEffect, useState } from 'react'
import Link from "next/link"
import { useDebounceCallback} from 'usehooks-ts'
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { signUpSchema } from "@/app/Schemas/signUpSchema"
import axios,{AxiosError} from 'axios'
import { ApiResponse } from "@/types/ApiResponse"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"    

function page() {
    const [username,setUsername]=useState('')
    const [usernameMessage, setUsernameMessage]= useState('')
    const[isCheckingUsername,setIsCheckingUsername]= useState(false)
    const[isSubmitting,setIsSubmitting]=useState(false)
    const debounced = useDebounceCallback(setUsername, 300)
    const router=useRouter()

    // zod implementation 
    const form = useForm<z.infer<typeof signUpSchema>>({
        resolver: zodResolver(signUpSchema),
        defaultValues:{
            username:'',
            email:'',
            password:'',
            
        }
        
    })
    // console.log(form)

    useEffect(()=>{
        const checkUsernameUnique=async ()=>{
            // first time load no need to check
            if(username){
                setIsCheckingUsername(true)
                setUsernameMessage('')
                try{
                    const response=await axios.get(`/api/check-username-unique?username=${username}`)
                    let message=response.data.message
                    setUsernameMessage(message)
                    
                } catch(error){
                    const axiosError=error as AxiosError<ApiResponse>
                    setUsernameMessage(axiosError.response?.data.message?? "error checking username")


                }
                finally{
                    setIsCheckingUsername(false)
                }

            }
        }
        checkUsernameUnique();

    }
    ,[username])


    const onSubmit = async (data:z.infer<typeof signUpSchema> )=>{
        setIsSubmitting(true);
        try{
            const response=await axios.post<ApiResponse>('/api/sign-up', data)
            // success toast for pop up 
            toast.success("success",
            {description: response.data.message}
           )
           // verification email bhi chli gyi ab success ho gya and user ko dikh gya user registered successfully 
           // plz verify ur email then route krke usko verify page pr bhej diya jha vo username extract krega and code daalega
           router.replace(`/verify/${data.username}`)
           setIsSubmitting(false)

        } catch(error){
            console.error("error in sign up of user", error)
            const axiosError=error as AxiosError<ApiResponse>
            let errorMessage=axiosError.response?.data.message
            toast.error("Signup failed ",{
                description: errorMessage , 
            })
            setIsSubmitting(false)

        }
          

    }

    
  return (
    <div className='flex justify-center items-center min-h-screen bg-gray-100'>
       <div className='w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md'>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">
            Join Mystery message
          </h1>
          <p className="mb-4">Sign up to start your anonymous adventure</p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <FieldGroup>
            <Controller
              name="username"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="username-input">
                    Username
                  </FieldLabel>
                  <Input
                    {...field}
                    id="username-input"
                    aria-invalid={fieldState.invalid}
                    placeholder="enter the username"
                    autoComplete="off "
                    onChange={(e)=>{
                        field.onChange(e)
                        debounced(e.target.value)
                    }}
                  />
                  {isCheckingUsername && <Loader2
                  className="animate-spin"/> }
                  <p className={`text-sm ${usernameMessage==='Username is unique' ? 'text-green-500':'text-red-500'} `}> test {usernameMessage }</p>
                  <FieldDescription>
                    Please choose a unique username. 
                    You can use letters and numbers.
                    </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            </FieldGroup>






            <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="email-input">
                    Email
                  </FieldLabel>
                  <Input 
                    {...field}
                    id="email-input"
                    aria-invalid={fieldState.invalid}
                    placeholder="enter the email address"
                    autoComplete="on "
                    
                  />
            
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            </FieldGroup>





            <FieldGroup>
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="password-input">
                    Password
                  </FieldLabel>
                  <Input type='password'
                    {...field}
                    id="password-input"
                    aria-invalid={fieldState.invalid}
                    placeholder="enter the password"
                    autoComplete="on "
                    
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            </FieldGroup>

            <Button type='submit' disabled={isSubmitting}>
                {
                    isSubmitting? (
                        <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin'/> please wait
                        </>
                    ) : ('Signup')
                }
                
            </Button>
        </form>
        <div className="text-center mt-4">
          <p>
            Already a member?{' '}
            <Link href="/sign-in" className="text-blue-600 hover:text-blue-800">
              Sign In
            </Link>
          </p>
        </div>


       </div>
    </div>
  )
}

export default page