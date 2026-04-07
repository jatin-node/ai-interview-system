"use client"

import Sidebar from "@/components/dashboard/Sidebar"
import { Upload, FileText, Play } from "lucide-react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

export default function ResumePage() {
    const [file, setFile] = useState<File | null>(null)
    const [resumes, setResumes] = useState<any[]>([])   // ✅ FIX
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

    // ======================
    // FETCH RESUMES
    // ======================
    const fetchResume = async () => {
        try {
            const token = localStorage.getItem("token")
            if (!token) return

            const res = await fetch(`${api}/resume`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (!res.ok) return

            const data = await res.json()

            setResumes(data.resumes || [])   // ✅ FIX

        } catch (err) {
            console.error("Fetch resume error:", err)
        }
    }

    useEffect(() => {
        fetchResume()
    }, [])

    // ======================
    // UPLOAD
    // ======================
    const handleUpload = async () => {
        if (!file) return

        try {
            const token = localStorage.getItem("token")

            const form = new FormData()
            form.append("file", file)

            const res = await fetch(`${api}/resume/upload`, {
                method: "POST",
                body: form,
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (!res.ok) {
                alert("Upload failed")
                return
            }

            setFile(null)
            fetchResume()   // ✅ refresh

        } catch (err) {
            console.error(err)
            alert("Upload error")
        }
    }

    // ======================
    // DELETE
    // ======================
    const handleDelete = async (id: string) => {

        const confirmDelete = confirm("Delete this resume?")
        if (!confirmDelete) return

        try {
            const token = localStorage.getItem("token")

            const res = await fetch(`${api}/resume/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (!res.ok) {
                alert("Failed to delete")
                return
            }

            fetchResume()   // ✅ FIX (not set null)

        } catch (err) {
            console.error(err)
        }
    }

    // ======================
    // START INTERVIEW
    // ======================
    const startResumeInterview = async () => {

        setLoading(true)

        try {
            const token = localStorage.getItem("token")

            const res = await fetch(`${api}/interviews/start`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    role: "Software Engineer",
                    difficulty: "Medium",
                    question_count: 5,
                    mode: "resume"
                })
            })

            if (!res.ok) {
                alert("Failed to start interview")
                return
            }

            const data = await res.json()

            router.push(`/interview/session/${data.session_id}`)

        } catch (err) {
            console.error(err)
            alert("Error starting interview")
        } finally {
            setLoading(false)
        }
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
                        <h2 className="text-lg font-semibold">Upload Resume</h2>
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

                {/* RESUME LIST */}
                <div className="space-y-4 mt-4">

                    {resumes.length > 0 ? (
                        resumes.map((resume) => (
                            <div
                                key={resume.id}
                                className="bg-[#16161B] border border-[#1e2536] rounded-lg px-4 py-3 flex items-center justify-between hover:border-blue-500/40 transition"
                            >
                                <span className="text-sm font-medium">
                                    {resume.file_name}
                                </span>

                                <div className="flex items-center gap-2">

                                    <button
                                        onClick={startResumeInterview}
                                        disabled={loading}
                                        className="text-xs px-3 py-1 rounded bg-green-600 hover:bg-green-700 disabled:opacity-50"
                                    >
                                        {loading ? "Starting..." : "Start"}
                                    </button>

                                    <button
                                        onClick={() => handleDelete(resume.id)}
                                        className="text-xs px-3 py-1 rounded bg-red-600/20 text-red-400 hover:bg-red-600/30"
                                    >
                                        Delete
                                    </button>

                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-gray-400">
                            No resume uploaded yet.
                        </p>
                    )}

                </div>

            </div>

            {/* LOADING */}
            {loading && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div className="bg-[#16161B] p-6 rounded-xl text-center">

                        <div className="animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"></div>

                        <p className="text-white text-sm">
                            Preparing your interview...
                        </p>

                        <p className="text-gray-400 text-xs mt-1">
                            Generating questions
                        </p>

                    </div>
                </div>
            )}

        </div>
    )
}