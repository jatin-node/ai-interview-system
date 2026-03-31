"use client"

import Link from "next/link"
import { LayoutDashboard, History, FileText, Plus, LogOut } from "lucide-react"
import { authService } from "@/services/authService"
import { useRouter, usePathname } from "next/navigation"

export default function Sidebar() {

    const router = useRouter()
    const pathname = usePathname()

    const handleLogout = () => {
        authService.logout()
        router.push("/login")
    }

    const navItem = (path: string, label: string, Icon: any) => {

        const active = pathname === path

        return (
            <Link
                href={path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition
${active
                        ? "bg-blue-600/10 border border-blue-500/30 text-blue-400"
                        : "text-gray-400 hover:bg-[#1e2230] hover:text-white"
                    }`}
            >

                <Icon size={18} />

                {label}

            </Link>
        )

    }

    return (

        <div className="w-full sm:max-w-64 sm:min-h-screen bg-[#16161B] sm:border-r border-b sm:border-b-0 border-[#1e2536] p-6 flex flex-col justify-between">

            {/* TOP */}

            <div>

                {/* LOGO */}

                <div className="mb-10">

                    <h2 className="text-2xl font-semibold text-blue-500">
                        InterviewAI
                    </h2>

                    <p className="text-[12.5px] text-gray-400">
                        Master Your Interviews
                    </p>

                </div>


                {/* NAVIGATION */}

                <nav className="space-y-2">

                    {navItem("/dashboard", "Dashboard", LayoutDashboard)}

                    {navItem("/history", "History", History)}

                    {navItem("/resume", "Resume", FileText)}


                    {/* NEW INTERVIEW */}

                    <button
                        onClick={() => router.push("/interview/setup/role")}
                        className="flex items-center justify-center gap-2 mt-6 w-full 
bg-linear-to-r from-blue-500 to-blue-600
hover:from-blue-600 hover:to-blue-700
py-3 rounded-xl font-medium transition cursor-pointer"
                    >

                        <Plus size={18} />

                        New Interview

                    </button>

                </nav>

            </div>


            {/* PROFILE */}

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
                    onClick={handleLogout}
                    className="flex items-center gap-3 mt-4 px-4 py-3 hover:text-red-500 hover:bg-[#1c1f2b] rounded-xl w-full transition cursor-pointer"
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