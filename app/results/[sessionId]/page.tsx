"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import process from "process"
import Sidebar from "@/components/dashboard/Sidebar"
import { ChevronDown, Trophy } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export default function ResultPage() {

    const { sessionId } = useParams()
    const router = useRouter()

    const [data, setData] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const [openIndex, setOpenIndex] = useState<number | null>(null)

    const toggle = (index: number) => {
        setOpenIndex(openIndex === index ? null : index)
    }

    useEffect(() => {
        loadResult()
    }, [])
    console.log(data)
    const loadResult = async () => {
        try {
            const token = localStorage.getItem("access_token")

            const res = await fetch(`${API}/interviews/${sessionId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (!res.ok) throw new Error("Failed to fetch result")

            const json = await res.json()

            console.log("RESULT STATUS:", json.status)

            if (json.status !== "completed") {
                // 🔥 polling instead of redirect - don't set loading to false
                setTimeout(loadResult, 2000)
                return
            }

            if (json.status === "failed") {
                setLoading(false)
                setData(null)
                return
            }

            setLoading(false)
            setData(json)

        } catch (err) {
            console.error(err)
            // Only show error after waiting a few retries
            setTimeout(loadResult, 2000)
        }
    }

    if (loading) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-[#0C0C0D] text-white z-[9999]">
                <div className="flex flex-col items-center gap-6 max-w-md px-6">
                    <div className="relative w-16 h-16">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-spin" style={{ backgroundClip: 'padding-box', padding: '2px' }}></div>
                        <div className="absolute inset-2 bg-[#0C0C0D] rounded-full"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <svg className="w-8 h-8 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        </div>
                    </div>
                    <div className="text-center">
                        <h2 className="text-xl font-semibold mb-2">Evaluating Your Interview</h2>
                        <p className="text-gray-400 text-sm">
                            Analyzing your answers using AI and linguistic features...
                        </p>
                    </div>
                    <div className="w-full bg-[#1a1a1f] rounded-full h-1 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 animate-pulse" style={{ width: '60%' }}></div>
                    </div>
                    <p className="text-xs text-gray-500">This may take a minute</p>
                </div>
            </div>
        )
    }

    if (!data) {
        return (
            <div className="min-h-screen flex items-center justify-center text-red-500 bg-[#0C0C0D]">
                <div className="text-center">
                    <p className="text-xl font-semibold mb-2">Unable to Load Results</p>
                    <p className="text-gray-400 mb-4">There was an error evaluating your interview. Please try again.</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white"
                    >
                        Reload Page
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col sm:flex-row min-h-screen bg-[#0C0C0D] text-white overflow-hidden">
            <Sidebar />
            <div className="w-full bg-[#0C0C0E] text-white px-40 py-6">


                {/* BACK */}
                <button
                    onClick={() => router.push("/dashboard")}
                    className="cursor-pointer hover:text-white text-gray-400 mb-6"
                >
                    ← Back to Dashboard
                </button>

                {/* TITLE */}
                <h1 className="text-3xl font-semibold mb-2">
                    Interview Results
                </h1>

                <p className="text-gray-400 mb-8">
                    {data.role || "Role"} • {data.difficulty || "Level"}
                </p>

                {/* OVERALL SCORE */}
                <div className="bg-[#0D1118] border border-[#172946] p-10 rounded-xl text-center mb-8">
                    {/* 🏆 TROPHY ICON */}
                    <div className="flex justify-center mb-4">
                        <Trophy size={52} className="text-yellow-400" />
                    </div>
                    <p className="text-gray-400 mb-2">Overall Score</p>

                    <p className={`text-6xl font-bold ${(data.final_score || 0) >= 7 ? 'text-green-500' :
                        (data.final_score || 0) >= 5 ? 'text-yellow-500' :
                            'text-red-500'
                        }`}>
                        {(data.final_score || 0).toFixed(1)}
                    </p>

                    <p className="text-gray-400 mt-2">Out of 10</p>
                </div>

                {/* SCORE CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

                    <ScoreCard
                        title="Content Score"
                        value={data.average_content_score || 0}
                        subtitle="Technical accuracy & completeness"
                    />

                    <ScoreCard
                        title="Confidence Score"
                        value={data.average_confidence_score || 0}
                        subtitle="Clarity & decisiveness"
                    />

                    <ScoreCard
                        title="Communication Score"
                        value={data.average_communication_score || 0}
                        subtitle="Structure & articulation"
                    />

                </div>


                {/* DETAILED FEEDBACK */}
                <div className="bg-[#16161B] border border-[#1f2937] p-6 rounded-xl">

                    <h2 className="text-xl font-semibold mb-6">
                        Detailed Feedback
                    </h2>

                    {data.questions.map((q: any, index: number) => (

                        <div
                            key={index}
                            className="border-b border-[#1f2937] py-4"
                        >

                            {/* HEADER (CLICKABLE) */}
                            <div
                                className="flex justify-between items-center cursor-pointer"
                                onClick={() => toggle(index)}
                            >

                                <div>
                                    <p className="text-white text-sm">
                                        Question {index + 1}
                                    </p>
                                    <p
                                        className="text-gray-400 text-sm max-w-[600px] truncate"
                                        title={q.question_text}
                                    >
                                        {q.question_text}
                                    </p>
                                </div>

                                <div className="flex items-center gap-6">

                                    {/* SCORES */}
                                    <div className="text-center text-xs">
                                        <p className="text-blue-400 text-lg">{q.content_score}/10</p>
                                        <p className="text-gray-400 text-xs">Content</p>
                                    </div>

                                    <div className="text-center text-xs">
                                        <p className="text-purple-400 text-lg">{q.confidence_score}/10</p>
                                        <p className="text-gray-400 text-xs">Confidence</p>
                                    </div>
                                    <div className="text-center text-xs">
                                        <p className="text-cyan-400 text-lg">{q.communication_score}/10</p>
                                        <p className="text-gray-400 text-xs">Communication</p>
                                    </div>

                                    <ChevronDown
                                        className={`transition ${openIndex === index ? "rotate-180" : ""}`}
                                    />

                                </div>
                            </div>

                            {/* DROPDOWN CONTENT */}
                            {openIndex === index && (

                                <div className="mt-4 space-y-4">

                                    {/* QUESTION */}
                                    <div>
                                        <p className="text-gray-400 text-sm">Question</p>
                                        <p className="text-white">{q.question_text}</p>
                                    </div>

                                    {!q.transcript && (
                                        <p className="text-yellow-400 text-xs mb-2">
                                            ⚠️ This question was skipped
                                        </p>
                                    )}

                                    {/* YOUR ANSWER */}
                                    <div>
                                        <p className="text-gray-400 text-sm">Your Answer</p>
                                        <p className="text-gray-300 bg-[#020617] p-3 rounded">
                                            {q.transcript || "Not answered"}
                                        </p>
                                    </div>

                                    {/* {q.video_url && (
                                        <div>
                                            <p className="text-gray-400 text-sm mt-4">Recorded Answer</p>
                                            <video
                                                controls
                                                src={q.video_url}
                                                className="w-full rounded-xl bg-black mt-2"
                                            />
                                        </div>
                                    )} */}

                                    {/* ❌ ISSUES */}
                                    <div className="bg-[#1a0f0f] border border-red-900 p-4 rounded-lg">
                                        <p className="text-red-400 text-sm font-medium mb-2">
                                            Issues in Your Answer
                                        </p>

                                        <ul className="list-disc pl-5 text-gray-300 text-sm space-y-1">
                                            {q.issues?.length > 0 ? (
                                                q.issues.map((issue: string, i: number) => (
                                                    <li key={i}>{issue}</li>
                                                ))
                                            ) : (
                                                <li>No major issues detected</li>
                                            )}
                                        </ul>
                                    </div>


                                    {/* ✅ CORRECT ANSWER */}
                                    <div className="bg-[#0f1a14] border border-green-900 p-4 rounded-lg">
                                        <p className="text-green-400 text-sm font-medium mb-2">
                                            Correct Answer / Approach
                                        </p>

                                        <p className="text-gray-300 text-sm">
                                            {q.correct_answer || "No additional guidance provided"}
                                        </p>
                                    </div>

                                </div>
                            )}

                        </div>
                    ))}

                </div>

                {/* ACTION BUTTONS */}
                <div className="flex items-center gap-4 mt-8 w-full justify-center">

                    <button
                        onClick={() => router.push("/interview/setup")}
                        className="bg-blue-600 cursor-pointer px-6 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Start New Interview
                    </button>

                    <button
                        onClick={() => router.push("/dashboard")}
                        className="cursor-pointer border border-gray-600 px-6 py-2 rounded-lg"
                    >
                        View All Interviews
                    </button>

                    {data.recording_url && (
        <button
            onClick={() => window.open(data.recording_url, "_blank")}
            className="cursor-pointer flex items-center gap-2 px-6 py-2 rounded-lg border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 hover:border-blue-500/70 text-blue-400 transition-all duration-200 group"
        >
            <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center group-hover:bg-blue-400 transition-colors">
                <svg className="w-2.5 h-2.5 text-white translate-x-px" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                </svg>
            </div>
            Watch Recording
        </button>
    )}

                </div>

            </div>
        </div>
    )
}


/* 🔥 SCORE CARD COMPONENT */

function ScoreCard({ title, value, subtitle }: any) {
    const numValue = value || 0
    const percentage = Math.min((numValue / 10) * 100, 100)

    let scoreColor = "text-red-500"
    if (numValue >= 7) scoreColor = "text-green-500"
    else if (numValue >= 5) scoreColor = "text-yellow-500"

    return (
        <div className="bg-[#16161B] border border-[#1f2937] p-6 rounded-xl">

            <p className="text-gray-400 text-sm">{title}</p>

            <p className={`text-3xl font-bold ${scoreColor} mt-2`}>
                {numValue.toFixed(1)}
            </p>

            <div className="h-2 bg-gray-700 mt-4 rounded-full overflow-hidden">

                <div
                    className={`h-full rounded-full transition-all duration-500 ${numValue >= 7 ? 'bg-green-500' :
                        numValue >= 5 ? 'bg-yellow-500' :
                            'bg-red-500'
                        }`}
                    style={{ width: `${percentage}%` }}
                />

            </div>

            <p className="text-gray-500 text-xs mt-2">
                {subtitle}
            </p>

        </div>
    )
}