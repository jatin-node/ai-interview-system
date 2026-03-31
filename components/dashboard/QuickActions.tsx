"use client"

import { useRouter } from "next/navigation"
import { Play, Upload, History, ChevronDown } from "lucide-react"

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

export default function QuickActions() {

    const router = useRouter()

    return (

        <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-6 relative">

            <h2 className="text-lg font-semibold mb-4">
                Quick Actions
            </h2>

            <div className="space-y-3">


                {/* START INTERVIEW */}

                <Popover>

                    <PopoverTrigger asChild>

                        <button className="cursor-pointer flex items-center justify-between w-full bg-blue-600 hover:bg-blue-700 transition rounded-lg p-4 shadow-sm">

                            <div className="flex items-center gap-3">

                                <Play size={18} />

                                <div className="text-left">

                                    <p className="font-medium">
                                        Start Interview
                                    </p>

                                    <p className="text-xs text-blue-200">
                                        Begin a new practice session
                                    </p>

                                </div>

                            </div>

                            <ChevronDown size={16} />

                        </button>

                    </PopoverTrigger>


                    <PopoverContent
                        align="start"
                        sideOffset={10}
                        className="w-96 p-2 bg-[#1b1b22] border border-[#2a2a35] rounded-xl shadow-2xl backdrop-blur z-50"
                    >

                        <div className="flex flex-col gap-1">


                            {/* STANDARD INTERVIEW */}

                            <button
                                onClick={() => router.push("/interview/start")}
                                className="flex items-start gap-3 w-full rounded-lg px-4 py-3 hover:bg-[#22222b] transition"
                            >
                                <Play size={18} className="mt-[2px] text-blue-400" />

                                <div className="text-left">
                                    <p className="font-medium text-sm text-white">
                                        Standard Interview
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        Practice role-based interview questions
                                    </p>
                                </div>
                            </button>

                            <div className="border-t border-[#2a2a35] my-1" />

                            {/* RESUME INTERVIEW */}

                            <button
                                onClick={() => router.push("/resume")}
                                className="flex items-start gap-3 w-full rounded-lg px-4 py-3 hover:bg-[#22222b] transition"
                            >

                                <Upload size={18} className="mt-[2px] text-blue-400" />

                                <div className="text-left">

                                    <p className="font-medium text-sm text-white">
                                        Resume Interview
                                    </p>

                                    <p className="text-xs text-gray-400">
                                        Generate interview questions from your resume
                                    </p>

                                </div>

                            </button>

                        </div>

                    </PopoverContent>

                </Popover>



                {/* UPLOAD RESUME */}

                <button
                    onClick={() => router.push("/resume")}
                    className="cursor-pointer flex items-center gap-3 w-full border border-[#1e2536] rounded-lg p-4 hover:bg-[#1a2030] transition"
                >

                    <Upload size={18} />

                    <div className="text-left">

                        <p>
                            Upload Resume
                        </p>

                        <p className="text-xs text-gray-500">
                            Get personalized questions
                        </p>

                    </div>

                </button>



                {/* HISTORY */}

                <button
                    onClick={() => router.push("/history")}
                    className="cursor-pointer flex items-center gap-3 w-full border border-[#1e2536] rounded-lg p-4 hover:bg-[#1a2030] transition"
                >

                    <History size={18} />

                    <div className="text-left">

                        <p>
                            View History
                        </p>

                        <p className="text-xs text-gray-500">
                            Track your progress
                        </p>

                    </div>

                </button>


            </div>

        </div>

    )

}