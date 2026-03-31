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
            setData(json)

        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">
                Loading Results...
            </div>
        )
    }

    if (!data) {
        return (
            <div className="min-h-screen flex items-center justify-center text-red-500">
                Failed to load results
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
                        <Trophy size={52} className="text-blue-500" />
                    </div>
                    <p className="text-gray-400 mb-2">Overall Score</p>

                    <p className="text-6xl font-bold text-red-500">
                        {data.final_score || 0}
                    </p>

                    <p className="text-gray-400 mt-2">Out of 100</p>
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
                        value={0}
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
                                        <p className="text-red-400 text-lg">{q.content_score}</p>
                                        <p className="text-gray-400">Content</p>
                                    </div>

                                    <div className="text-center text-xs">
                                        <p className="text-red-400 text-lg">{q.confidence_score}</p>
                                        <p className="text-gray-400">Confidence</p>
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

                                        <ul className="list-disc pl-5 text-gray-300 text-sm space-y-1">
                                            {q.correct_answer?.map((step: string, i: number) => (
                                                <li key={i}>{step}</li>
                                            ))}
                                        </ul>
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

                </div>

            </div>
        </div>
    )
}


/* 🔥 SCORE CARD COMPONENT */

function ScoreCard({ title, value, subtitle }: any) {
    return (
        <div className="bg-[#16161B] border border-[#1f2937] p-6 rounded-xl">

            <p className="text-gray-400 text-sm">{title}</p>

            <p className="text-3xl font-bold text-red-500 mt-2">
                {value}
            </p>

            <div className="h-1 bg-gray-700 mt-4 rounded">

                <div
                    className="h-1 bg-blue-500 rounded"
                    style={{ width: `${Math.min(value * 10, 100)}%` }}
                />

            </div>

            <p className="text-gray-500 text-xs mt-2">
                {subtitle}
            </p>

        </div>
    )
}