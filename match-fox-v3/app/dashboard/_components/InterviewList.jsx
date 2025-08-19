'use client'

import Image from "next/image";
import { toast } from "sonner";
import CompanyLogo from "../report/_components/CompanyLogo";
import Link from "next/link";
import { Calendar, Clock, ArrowRight } from "lucide-react";

export default function InterviewList({ interviews }) {

  return (
    <div className="space-y-3">
      {interviews.map((interview, index) => (
        <div 
          key={interview.id} 
          className="group bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl p-4 hover:shadow-lg hover:border-indigo-200 transition-all duration-200 cursor-pointer"
        >
          <Link href={`/dashboard/interview/${interview?.id}`} className="block">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                  {index + 1}
                </div>
              </div>
              
              <CompanyLogo 
                logo={interview?.company_logo} 
                company={interview?.company} 
                width="w-10" 
                height="h-10" 
              />
              
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                  {interview?.interview_name}
                </h3>
                <p className="text-xs text-gray-500 truncate">{interview?.company}</p>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Calendar size={12} />
                    <span>Created</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={12} />
                    <span>{interview?.status || 'Pending'}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex-shrink-0">
                <div className="p-2 bg-gray-100 group-hover:bg-indigo-100 rounded-lg transition-colors">
                  <ArrowRight size={16} className="text-gray-500 group-hover:text-indigo-600 transition-colors" />
                </div>
              </div>
            </div>
          </Link>
        </div>
      ))}
    </div>
  )
}