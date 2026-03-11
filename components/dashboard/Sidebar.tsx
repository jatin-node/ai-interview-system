"use client"

import Link from "next/link"
import { LayoutDashboard, History, FileText, Plus, LogOut } from "lucide-react"

export default function Sidebar() {

    return (

        <div className="w-64 min-h-screen bg-[#16161B] border-r border-[#1e2536] p-6 flex flex-col justify-between">

            {/* TOP SECTION */}

            <div>

                {/* LOGO */}

                <div className="mb-10">

                    <h2 className="text-xl font-semibold text-blue-500">
                        InterviewAI
                    </h2>

                    <p className="text-xs text-gray-400">
                        Master Your Interviews
                    </p>

                </div>


                {/* NAVIGATION */}

                <nav className="space-y-2">

                    {/* DASHBOARD */}

                    <Link
                        href="/dashboard"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl 
            bg-blue-600/10 border border-blue-500/30 
            text-blue-400"
                    >

                        <LayoutDashboard size={18} />

                        Dashboard

                    </Link>


                    {/* HISTORY */}

                    <Link
                        href="/history"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl 
            text-gray-400 hover:bg-[#1e2230] hover:text-white"
                    >

                        <History size={18} />

                        History

                    </Link>


                    {/* RESUME */}

                    <Link
                        href="/resume"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl 
            text-gray-400 hover:bg-[#1e2230] hover:text-white"
                    >

                        <FileText size={18} />

                        Resume

                    </Link>


                    {/* NEW INTERVIEW BUTTON */}

                    <button
                        className="flex items-center justify-center gap-2 mt-6 w-full 
            bg-linear-to-r from-blue-500 to-blue-600
            hover:from-blue-600 hover:to-blue-700
            py-3 rounded-xl font-medium transition"
                    >

                        <Plus size={18} />

                        New Interview

                    </button>

                </nav>

            </div>


            {/* BOTTOM PROFILE */}

            <div>

                <div className="flex items-center gap-3 bg-[#242428] py-3 px-4 rounded-xl">

                    <div className="w-7 h-7 flex items-center justify-center rounded-full bg-[#293751] text-sm font-semibold text-[#3C83F6]">

                        J

                    </div>

                    <div>

                        <p className="text-sm font-medium">
                            Jatin
                        </p>

                        <p className="text-[11px] text-gray-400">
                            jatin310522@gmail.com
                        </p>

                    </div>

                </div>


                {/* LOGOUT */}

                <button
                    className="flex items-center gap-3 mt-4 px-4 py-3 hover:text-red-500 hover:bg-[#1c1f2b] rounded-xl w-full transition"
                >

                    <LogOut size={18} />

                    <span className="font-medium">
                        Logout
                    </span>

                </button>

            </div>

        </div>

    )

}