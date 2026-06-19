"use client"

import { signInSchema } from '@/app/Schemas/signInSchema'
import { signIn } from "next-auth/react"
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { Controller, useForm } from 'react-hook-form'
import * as z from "zod"
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

function page() {
  const router=useRouter()
  const form = useForm<z.infer<typeof signInSchema>>({
  resolver: zodResolver(signInSchema),
  defaultValues: {
    identifier: '',
    password: ''
  }
})

const onSubmit = async (data: z.infer<typeof signInSchema>) => {
  const result = await signIn('credentials', {
    redirect: false,
    identifier: data.identifier,
    password: data.password
  })
  console.log(result)
  if (result?.error) {
      if (result.error === 'CredentialsSignin') {
        toast.error("Login failed",{
          description:"Incorrect username or password"
        })
      } else {
        toast.error("Error",{
          description:result.error
        })
      }
    }
  if(result?.url){
    // customize redirect , 
    router.replace('/dashboard')
  }

}

  return (
    <div className='flex justify-center items-center min-h-screen bg-gray-100'>
      <div className='w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md'>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">
            Join Mystery message
          </h1>
          <p className="mb-4">Sign In to Continue your anonymous adventure</p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
          <FieldGroup>
            <Controller
              name="identifier"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="username-input">
                    Username/Email
                  </FieldLabel>
                  <Input
                    {...field}
                    id="username-input"
                    aria-invalid={fieldState.invalid}
                    placeholder="enter the username"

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
                    password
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
          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Forgot Password?
            </Link>
          </div>
         <Button type='submit'>LogIn </Button>
        </form>
        <div className="text-center mt-4">
          <p>
            Not a member?{' '}
            <Link href="/sign-up" className="text-blue-600 hover:text-blue-800">
              Sign Up
            </Link>
          </p>
        </div>


      </div>
    </div>
  )
}

export default page