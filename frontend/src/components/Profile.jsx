'use client'

import React, { useState } from 'react'
import Navbar from './shared/Navbar'
import { Avatar, AvatarImage } from './ui/avatar'
import { Button } from './ui/button'
import { Contact, Mail, Pen } from 'lucide-react'
import { Badge } from './ui/badge'
import { Label } from './ui/label'
import AppliedJobTable from './AppliedJobTable'
import UpdateProfileDialog from './UpdateProfileDialog'
import { useSelector } from 'react-redux'
import useGetAppliedJobs from '@/hooks/useGetAppliedJobs'

const Profile = () => {
    useGetAppliedJobs();
    const [open, setOpen] = useState(false);
    const { user } = useSelector(store => store.auth);

    const isResume = !!user?.profile?.resume

    return (
        <div>
            <Navbar />
            <div className='max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl my-5 p-8'>
                <div className='flex justify-between'>
                    <div className='flex items-center gap-4'>
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={user?.profile?.profilePhoto} alt="profile" />
                        </Avatar>
                        <div>
                            <h1 className='font-medium text-xl'>{user?.fullname}</h1>
                            <p>{user?.profile?.bio}</p>
                        </div>
                    </div>
                    <Button onClick={() => setOpen(true)} className="text-right" variant="outline"><Pen /></Button>
                </div>
                <div className='my-5'>
                    <div className='flex items-center gap-3 my-2'>
                        <Mail />
                        <span>{user?.email}</span>
                    </div>
                    <div className='flex items-center gap-3 my-2'>
                        <Contact />
                        <span>{user?.phoneNumber}</span>
                    </div>
                </div>
                <div className='my-5'>
                    <Label className="text-md font-bold">Skills</Label>
                    <div className='flex items-center gap-1'>
                        <p>{user?.profile?.skills?.join(', ')}</p>
                    </div>
                </div>
                <div className='my-5 flex items-center gap-5'>
                    <Label className="text-md font-bold">Resume</Label>
                    <Badge className={`p-2 px-3 text-white ${isResume ? "bg-green-500" : "bg-red-500"}`} variant="outline">{isResume ? "Resume Available" : "Resume Not Available"}</Badge>
                    {user?.profile?.resume ? (
                        <a href={user.profile.resume} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline">View Resume</Button>
                        </a>
                    ) : (
                        <p className="text-gray-500">No resume uploaded</p>
                    )}

                </div>
                <div className='my-5'>
                    <Label className="text-md font-bold">Bio</Label>
                    <p>{user?.profile?.bio}</p>
                </div>
            </div>
            <div className='max-w-4xl mx-auto bg-white rounded-2xl'>
                <h1 className='font-bold text-lg my-5'>Applied Jobs</h1>
                <AppliedJobTable />
            </div>
            <UpdateProfileDialog open={open} setOpen={setOpen} />
        </div>
    )
}

export default Profile