"use client"

import Sidebar from "@/components/dashboard/Sidebar"
import { Upload, FileText } from "lucide-react"
import { useState } from "react"

export default function ResumePage() {

    const [file, setFile] = useState<File | null>(null)

    const handleUpload = () => {

        if (!file) return

        // send file to backend
        const form = new FormData()
        form.append("file", file)

        // fetch("/api/resume/upload",{ method:"POST", body:form })

    }

    return (

        <div className="flex min-h-screen bg-[#0C0C0D] text-white">

            <Sidebar />

            <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-8 py-8">

                <h1 className="text-3xl sm:text-4xl font-bold">
                    Resume Manager
                </h1>

                <p className="text-gray-400 mt-2 mb-8">
                    Upload your resume to get personalized, role-specific interview questions
                </p>


                {/* UPLOAD CARD */}

                <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-6 mb-6">

                    <div className="flex items-center gap-3 mb-3">

                        <Upload className="text-blue-400" />

                        <h2 className="text-lg font-semibold">
                            Upload Resume
                        </h2>

                    </div>

                    <p className="text-sm text-gray-400 mb-4">
                        Upload a PDF file containing your resume. Our AI will extract your skills, projects, and technologies to create tailored interview questions.
                    </p>


                    <label className="text-sm text-gray-300">
                        Select File
                    </label>

                    <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="mt-2 w-full bg-[#0f0f14] border border-[#2a2a35] rounded-lg px-3 py-2"
                    />


                    <button
                        onClick={handleUpload}
                        className="mt-4 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center gap-2"
                    >

                        <Upload size={16} />

                        Upload & Analyze

                    </button>

                </div>


                {/* INFO CARD */}

                <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-6">

                    <div className="flex items-center gap-3 mb-3">

                        <FileText className="text-blue-400" />

                        <h3 className="font-semibold">
                            Why Upload Your Resume?
                        </h3>

                    </div>

                    <ul className="text-sm text-gray-400 space-y-1">

                        <li>• Get questions tailored to your specific skills and experience</li>

                        <li>• Practice answering questions about your actual projects</li>

                        <li>• Receive feedback that's relevant to your career level</li>

                        <li>• Prepare for role-specific technical challenges</li>

                    </ul>

                </div>

            </div>

        </div>

    )

}