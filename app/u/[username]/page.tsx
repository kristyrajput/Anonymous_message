"use client"
import React, { useState } from 'react'
import axios, { AxiosError } from 'axios'
import {z} from 'zod'
import { Controller, useForm } from 'react-hook-form'
import { messageSchema } from '@/app/Schemas/messageSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useParams } from 'next/navigation'
import { ApiResponse } from '@/types/ApiResponse'
import { toast } from 'sonner'
import { FieldGroup, Field, FieldLabel, FieldError } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

const page = () => {
    const[isLoading,setIsLoading]=useState(false)
    const form=useForm<z.infer<typeof messageSchema>>({
        resolver:zodResolver(messageSchema),
        defaultValues:{
            content:''
        }
    })

    const params=useParams<{username:string}>();
    const username=params.username;

    const onSubmit=async(data:z.infer<typeof messageSchema>)=>{
        setIsLoading(true)
        try{
            
            const response=await axios.post<ApiResponse>('/api/send-messages',{
            ...data,username
        });
        toast.message(response.data.message)
        form.reset({content: '' })
        } catch(error){
            const axiosError=error as AxiosError<ApiResponse>
            toast.error("Error",{description:axiosError.response?.data.message})

        }
        finally{
            setIsLoading(false)
        }
        
    }


  return (
    <div className="container mx-auto my-8 p-6 bg-white rounded max-w-4xl">
       <h1 className="text-4xl font-bold mb-6 text-center">
        Public Profile Link
      </h1>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
        <FieldGroup>
            <Controller
              name="content"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="username-input">
                    Send Anonymous Messages to @{username}
                  </FieldLabel>
                  <Textarea 
                    {...field} 
                    placeholder='enter the anonymous messages here'
                    className='resize-none'>
                  </Textarea>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <div className='flex justify-center'>
            {isLoading ? (
              <Button disabled>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </Button>
            ) : (
              <Button type="submit" disabled={isLoading || !form.watch('content')}>
                Send It
              </Button>
            )}
          </div>

      </form>

    </div>
  )
}

export default page