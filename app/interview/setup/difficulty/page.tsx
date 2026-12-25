"use client"

import { Suspense, useState, useEffect } from "react"
import Sidebar from "@/components/dashboard/Sidebar"
import StepIndicator from "@/components/interview/StepIndicator"
import { Target, Sparkles } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

function DifficultyContent() {

    const router = useRouter()
    const searchParams = useSearchParams()

    const role = searchParams.get("role") || "Software Engineer"

    const [difficulty, setDifficulty] = useState("Medium")
    const [questions, setQuestions] = useState(5)

    const difficulties = [
        {
            name: "Easy",
            desc: "Basic questions, good for beginners",
            score: 30,
        },
        {
            name: "Medium",
            desc: "Moderate complexity, standard interview",
            score: 60,
        },
        {
            name: "Hard",
            desc: "Advanced topics, challenging questions",
            score: 90,
        }
    ]

    const selectedDifficulty = difficulties.find(d => d.name === difficulty) || difficulties[1]

    // Adjust question count automatically when difficulty changes
    useEffect(() => {

        if (difficulty === "Easy") setQuestions(5)
        if (difficulty === "Medium") setQuestions(7)
        if (difficulty === "Hard") setQuestions(10)

    }, [difficulty])

    const handleNext = () => {

        router.push(
            `/interview/setup/device?role=${encodeURIComponent(role)}&difficulty=${difficulty}&difficulty_score=${selectedDifficulty.score}&questions=${questions}`
        )

    }

    return (

        <div className="flex min-h-screen bg-[#0C0C0D] text-white">

            <Sidebar />

            <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-8 py-8">

                {/* HEADER */}

                <h1 className="text-3xl sm:text-4xl font-bold">
                    Setup Your Interview
                </h1>

                <p className="text-gray-400 mt-2 mb-8">
                    Configure your practice session to match real interview conditions
                </p>

                {/* STEPPER */}

                <StepIndicator step={2} />

                {/* CARD */}

                <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-6 sm:p-8">

                    {/* TITLE */}

                    <div className="flex items-center gap-3 mb-1">

                        <Target className="text-blue-400" />

                        <h2 className="text-xl font-semibold">
                            Choose Difficulty
                        </h2>

                    </div>

                    <p className="text-gray-400 text-sm mb-6">
                        Select the interview difficulty level
                    </p>


                    {/* DIFFICULTY CARDS */}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

                        {difficulties.map(d => (

                            <button
                                key={d.name}
                                onClick={() => setDifficulty(d.name)}
                                className={`cursor-pointer rounded-lg border p-5 text-left transition
              ${difficulty === d.name
                                        ? "border-blue-500 bg-blue-500/10 shadow-[0_0_10px_rgba(59,130,246,0.4)]"
                                        : "border-[#2a2a35] hover:border-blue-500"
                                    }`}
                            >

                                <div className="flex items-center justify-between gap-4">
                                    <h3 className="font-semibold text-lg">
                                        {d.name}
                                    </h3>
                                    <span className="text-xs font-medium text-blue-300">
                                        {d.score}/100
                                    </span>
                                </div>

                                <p className="text-gray-400 text-sm mt-2">
                                    {d.desc}
                                </p>

                            </button>

                        ))}

                    </div>


                    {/* QUESTION COUNT */}

                    <div className="mb-8">

                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Number of Questions
                        </label>

                        <div className="relative">

                            <select
                                value={questions}
                                onChange={(e) => setQuestions(Number(e.target.value))}
                                className="cursor-pointer w-full bg-[#0f0f14] border border-[#2a2a35] rounded-lg px-4 py-2.5 text-sm text-gray-200 pr-10 appearance-none transition focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 hover:border-blue-400 "
                            >

                                <option value={2}>2 Questions</option>
                                <option value={5}>5 Questions</option>
                                <option value={7}>7 Questions</option>
                                <option value={10}>10 Questions</option>

                            </select>

                            {/* Arrow */}

                            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">

                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>

                            </div>

                        </div>

                    </div>


                    {/* INTERVIEW SUMMARY */}

                    <div className="border border-[#2a2a35] bg-[#1D1D21] rounded-lg p-5 mb-8">

                        <div className="flex items-center gap-2 mb-3">

                            <Sparkles className="text-blue-400" size={18} />

                            <h3 className="font-semibold">
                                Interview Summary
                            </h3>

                        </div>

                        <div className="space-y-1 text-sm text-gray-300">

                            <p>
                                Role: <span className="font-medium">{role}</span>
                            </p>

                            <p>
                                Difficulty: <span className="font-medium">{difficulty} ({selectedDifficulty.score}/100)</span>
                            </p>

                            <p>
                                Questions: <span className="font-medium">{questions}</span>
                            </p>

                        </div>

                    </div>


                    {/* FOOTER */}

                    <div className="flex justify-between items-center">

                        <button
                            onClick={() => router.back()}
                            className="cursor-pointer px-4 py-2 border border-[#2a2a35] rounded-lg hover:bg-[#1a1a22]"
                        >
                            Back
                        </button>

                        <button
                            onClick={handleNext}
                            className="cursor-pointer px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
                        >
                            Next
                        </button>

                    </div>

                </div>

            </div>

        </div>

    )

}

export default function DifficultyPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[#0C0C0D] flex items-center justify-center text-white">
                Loading interview setup...
            </div>
        }>
            <DifficultyContent />
        </Suspense>
    )
}