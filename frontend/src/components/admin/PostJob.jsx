import React, { useState } from 'react';
import Navbar from '../shared/Navbar';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { useSelector } from 'react-redux';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '@/utils/constant';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const PostJob = () => {
  const [input, setInput] = useState({
    title: '',
    description: '',
    requirements: '',
    salary: '',
    location: '',
    jobType: '',
    experience: '',
    position: '',
    companyId: '',
    category: '',
    tags: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { companies } = useSelector((store) => store.company);

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const selectChangeHandler = (companyId) => {
    setInput({ ...input, companyId });
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    const payload = {
      title: input.title,
      description: input.description,
      requirements: input.requirements.split(',').map((req) => req.trim()),
      salary: Number(input.salary),
      location: input.location,
      jobType: input.jobType,
      experienceLevel: Number(input.experience),
      position: Number(input.position),
      company: input.companyId,
      category: input.category,
      tags: input.tags.split(',').map((tag) => tag.trim()),
    };

    console.log(payload);

    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE_URL}${API_ENDPOINTS.CREATE_JOB}`, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
        withCredentials: true,
      });
      if (res.data.success) {
        toast.success(res.data.message);
        navigate('/admin/jobs');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
        <form
          onSubmit={submitHandler}
          className="bg-white w-full max-w-4xl p-8 rounded-xl shadow-xl grid grid-cols-2 gap-6"
        >
          <div>
            <Label>Title</Label>
            <Input name="title" value={input.title} onChange={changeEventHandler} required />
          </div>
          <div>
            <Label>Description</Label>
            <Input name="description" value={input.description} onChange={changeEventHandler} required />
          </div>
          <div>
            <Label>Requirements (comma separated)</Label>
            <Input name="requirements" value={input.requirements} onChange={changeEventHandler} />
          </div>
          <div>
            <Label>Salary</Label>
            <Input name="salary" value={input.salary} onChange={changeEventHandler} />
          </div>
          <div>
            <Label>Location</Label>
            <Input name="location" value={input.location} onChange={changeEventHandler} />
          </div>
          <div>
            <Label>Job Type</Label>
            <Input name="jobType" value={input.jobType} onChange={changeEventHandler} />
          </div>
          <div>
            <Label>Experience Level</Label>
            <Input name="experience" value={input.experience} onChange={changeEventHandler} />
          </div>
          <div>
            <Label>Number of Positions</Label>
            <Input type="number" name="position" value={input.position} onChange={changeEventHandler} />
          </div>
          <div>
            <Label>Category</Label>
            <Input name="category" value={input.category} onChange={changeEventHandler} />
          </div>
          <div>
            <Label>Tags (comma separated)</Label>
            <Input name="tags" value={input.tags} onChange={changeEventHandler} />
          </div>
          <div className="col-span-2">
            {companies.length > 0 ? (
              <>
                <Label>Company</Label>
                <Select onValueChange={selectChangeHandler}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a Company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {companies.map((company) => (
                        <SelectItem key={company._id} value={company._id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </>
            ) : (
              <p className="text-sm text-red-600 font-semibold">
                *Please register a company first before posting a job.
              </p>
            )}
          </div>
          <div className="col-span-2">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait...
                </>
              ) : (
                'Post New Job'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJob;