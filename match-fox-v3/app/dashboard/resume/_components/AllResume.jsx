'use client'

import fetchResumes from "@/app/service/resume/fetchResumes";
import LoadingOverlay from "@/components/LoadingOverlay";
import Modal from "@/components/Modal";
import { formatDate } from "@/lib/utils/helper";
import { Briefcase, Building2, FileText, RepeatIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner";

export default function AllResume() {

    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [openModalIndex, setOpenModalIndex] = useState(null);
    

    const resumeRef = useRef(null);
    
    const getResumes = async () =>{
        try{
            setLoading(true);
            const result = await fetchResumes();
            console.log("API Result:", result);
            
            if(result?.state){
                console.log("Successfully fetched resumes:", result.data);
                setResumes(result?.data || []);
            } else {
                console.log("Failed to fetch resumes:", result?.error);
                toast.error(result?.error || "Failed to fetch resumes");
            }
        } catch(error){
            console.log("Something went wrong: ", error);
            toast.error(`Error: ${error.message || error}`);
        } finally{
            setLoading(false);
        }
    }
    useEffect(() =>{
        getResumes();
    }, []);


    if(loading){
        return(
            <>
                <LoadingOverlay text="Loading Resumes..." />
            </>
        )
    }
  
    return (
        <>
        <div>
            <div className='border-b border-gray-100 shadow shadow-gray-50 pt-8'>
          <h1 className="flex items-center gap-2 w-full max-w-4xl mx-auto text-2xl font-bold text-gray-900 mb-6">
            <FileText className="text-gray-800" />
            All Resumes
          </h1>
          
          {/* Test Button for Development */}
          {process.env.NODE_ENV === 'development' && (
            <div className="w-full max-w-4xl mx-auto mb-4">
              <button
                onClick={getResumes}
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              >
                Refresh Resumes
              </button>
              <button
                onClick={async () => {
                  try {
                    const response = await fetch('/api/resume/test-resumes');
                    const data = await response.json();
                    console.log('Test API Response:', data);
                    toast.info(`Test API: ${data.data?.totalUserResumes || 0} resumes found`);
                  } catch (error) {
                    console.error('Test API Error:', error);
                    toast.error('Test API failed');
                  }
                }}
                className="ml-2 bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
              >
                Test API
              </button>
              <button
                onClick={async () => {
                  try {
                    const response = await fetch('/api/resume/create-test-resume', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                    });
                    const data = await response.json();
                    console.log('Create Test Resume Response:', data);
                    if (data.state) {
                      toast.success('Test resume created successfully!');
                      getResumes(); // Refresh the list
                    } else {
                      toast.error(data.error || 'Failed to create test resume');
                    }
                  } catch (error) {
                    console.error('Create Test Resume Error:', error);
                    toast.error('Failed to create test resume');
                  }
                }}
                className="ml-2 bg-purple-500 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
              >
                Create Test Resume
              </button>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  
                  try {
                    const formData = new FormData();
                    formData.append('file', file);
                    formData.append('clerkId', 'user_2z2bjnWfxBS7Gc5gSZN3xSxojHk'); // You'll need to get this dynamically
                    
                    const response = await fetch('/api/resume/upload-resume', {
                      method: 'POST',
                      body: formData,
                    });
                    const data = await response.json();
                    console.log('Upload Resume Response:', data);
                    if (data.state) {
                      toast.success('Resume uploaded successfully!');
                      getResumes(); // Refresh the list
                    } else {
                      toast.error(data.error || 'Failed to upload resume');
                    }
                  } catch (error) {
                    console.error('Upload Resume Error:', error);
                    toast.error('Failed to upload resume');
                  }
                }}
                className="ml-2 bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded cursor-pointer"
                style={{ display: 'none' }}
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="ml-2 bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded cursor-pointer"
              >
                Upload File
              </label>
            </div>
          )}
        </div>
      <div className="w-full max-w-4xl mx-auto pt-4">
      {/* Debug Info */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mb-4 p-4 bg-gray-100 rounded-lg">
          <p className="text-sm text-gray-600">Debug Info:</p>
          <p className="text-xs text-gray-500">Resumes count: {resumes?.length || 0}</p>
          <p className="text-xs text-gray-500">Loading: {loading ? 'Yes' : 'No'}</p>
        </div>
      )}
      
      {/* Resume List */}
      {resumes && resumes.length > 0 ? (
        resumes.map((resume, index) => (
          <div
            key={index}
            className="flex items-start justify-between p-5 border border-gray-200 rounded-lg bg-white shadow-sm hover:shadow-md transition duration-200 mb-4"
          >
            {/* Resume Info */}
            <div className="flex items-start gap-4">
              <div className="flex flex-col gap-1">
                {/* File Info Tags */}
                <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                  {/* file_name as link */}
                  <button
                    onClick={() => setOpenModalIndex(index)}
                    className="flex items-center gap-1 bg-gray-100 border border-gray-200 rounded-full px-3 py-1 text-xs font-medium text-indigo-700 hover:underline"
                  >
                    <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                    {resume?.file_name}
                  </button>

                  {/* file_type */}
                  <span className="flex items-center gap-1 bg-gray-100 border border-gray-200 rounded-full px-3 py-1 text-xs font-medium">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                    {resume?.file_type}
                  </span>
                </div>

                {/* Upload Date */}
                <p className="text-xs text-gray-500 mt-1">
                  Uploaded on:{" "}
                  <span className="font-medium text-gray-700">
                    {formatDate(resume?.uploaded_at)}
                  </span>
                </p>
              </div>
            </div>

            {/* Modal for each resume */}
{openModalIndex === index && (
  <Modal
    isOpen={openModalIndex === index}
    onClose={() => setOpenModalIndex(null)}
    title="Resume Preview"
    width="max-w-4xl"
  >
    <div className="bg-gray-50 p-4 sm:p-8 flex flex-col items-center">
      <iframe
        srcDoc={resume?.html_content}
        className="w-full max-w-4xl bg-white shadow-lg rounded-md"
        style={{
          height: "80vh",           // make it responsive
          overflowY: "auto",        // allow vertical scroll
          border: "none",
        }}
      />
    </div>
  </Modal>
)}

          </div>
        ))
      ) : (
        <div className="text-sm text-gray-500">No resumes uploaded yet.</div>
      )}
      </div>
        </div>
    </>
    )
};


