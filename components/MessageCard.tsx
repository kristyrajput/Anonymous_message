"use client"
import React, { useState } from 'react'
import {
    Card,
    CardAction,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from './ui/button'
import { X, Pencil } from 'lucide-react'
import { Message } from '@/model/User'
import {toast} from "sonner"
import { ApiResponse } from '@/types/ApiResponse'
import axios from 'axios'
import dayjs from 'dayjs';
type MessageCardprops={
    message:Message;
    onMessageDelete : (messageId: string)=> void
}
const MessageCard = ({ message, onMessageDelete} : MessageCardprops) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState(message.content);
    const handleDeleteConfirm=async ()=>{
        const response=await axios.delete<ApiResponse>(`/api/delete-message/${message._id}`)
        toast.message(response.data.message)
        onMessageDelete(message._id.toString() ) ;
    }
    const handleUpdateMessage = async () => {
     try {
      const response = await axios.put<ApiResponse>(
       `/api/update-message/${message._id}`,
       {
        content: editedContent,
       }
      );

      toast.success(response.data.message);

      setIsEditing(false);

      window.location.reload();
     } catch (error) {
       toast.error("Failed to update message");
      }
    };
    

    return (
  <Card className="card-bordered">
    <CardHeader>
      <div className="flex justify-between items-start gap-2">

        <div className="flex-1">
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="w-full border rounded p-2"
                rows={3}
              />

              <div className="flex gap-2">
                <Button size="sm" onClick={handleUpdateMessage}>
                  Save
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditedContent(message.content);
                    setIsEditing(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <CardTitle>{message.content}</CardTitle>
          )}
        </div>

        <div className="flex gap-2">

          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="w-4 h-4" />
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <X className="w-5 h-5" />
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Are you absolutely sure?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  This action cannot be undone. This will permanently
                  delete this message.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>
                  Cancel
                </AlertDialogCancel>

                <AlertDialogAction onClick={handleDeleteConfirm}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

        </div>
      </div>

      <div className="text-sm">
        {dayjs(message.createdAt).format('MMM D, YYYY h:mm A')}
      </div>
    </CardHeader>
  </Card>
);
}
export default MessageCard;