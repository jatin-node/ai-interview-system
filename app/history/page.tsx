"use client"

import { useEffect, useState } from "react"
import Sidebar from "@/components/dashboard/Sidebar"
import { useRouter } from "next/navigation"
import { Search, History, ChevronRight, Calendar, BarChart2 } from "lucide-react"
import { interviewService } from "@/services/interviewService"
import { authService } from "@/services/authService"

type Interview = {
  id: string
  role: string
  difficulty: string
  score: number
  status: string
  created_at: string
}

export default function HistoryPage() {
  const router = useRouter()

  const [interviews, setInterviews] = useState<Interview[]>([])
  const [filtered, setFiltered] = useState<Interview[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push("/login")
      return
    }

    async function load() {
      try {
        const resp: any = await interviewService.getDashboard()
        const all = resp.recent_interviews || []
        setInterviews(all)
        setFiltered(all)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  // Search filter
  useEffect(() => {
    if (!search.trim()) {
      setFiltered(interviews)
      return
    }
    const q = search.toLowerCase()
    setFiltered(
      interviews.filter(i =>
        i.role?.toLowerCase().includes(q) ||
        i.difficulty?.toLowerCase().includes(q)
      )
    )
  }, [search, interviews])

  const scoreColor = (score: number) =>
    score > 70 ? "text-green-400"
    : score > 40 ? "text-yellow-400"
    : "text-gray-400"

  const statusBadge = (status: string) =>
    status === "completed"
      ? "bg-green-600/20 text-green-400"
      : "bg-yellow-600/20 text-yellow-400"

  return (
    <div className="flex min-h-screen bg-[#0C0C0D] text-white">
      <Sidebar />

      <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-8 py-8">

        <h1 className="text-3xl sm:text-4xl font-bold">Interview History</h1>
        <p className="text-gray-400 mt-2 mb-8">
          Review all your past interview sessions and track your progress
        </p>

        {/* SEARCH */}
        <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 bg-[#0f0f14] border border-[#2a2a35] rounded-lg px-3 py-2">
            <Search size={16} className="text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by role or difficulty..."
              className="bg-transparent outline-none w-full text-sm text-white placeholder-gray-500"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-gray-500 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex justify-center py-20">
            <svg className="animate-spin h-8 w-8 text-gray-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
          </div>

        ) : filtered.length === 0 ? (

          /* EMPTY STATE */
          <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-16 text-center">
            <div className="flex justify-center mb-4">
              <History size={42} className="text-gray-500" />
            </div>
            <p className="text-gray-400 mb-4">
              {search ? `No interviews found for "${search}"` : "No interview history yet"}
            </p>
            {!search && (
              <button
                onClick={() => router.push("/interview/setup/role")}
                className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg"
              >
                Start Your First Interview
              </button>
            )}
          </div>

        ) : (

          /* INTERVIEW LIST */
          <div className="bg-[#16161B] border border-[#1e2536] rounded-xl overflow-hidden">

            {/* Header row */}
            <div className="grid grid-cols-12 px-5 py-3 border-b border-[#1e2536] text-xs text-gray-500 uppercase tracking-wide">
              <span className="col-span-4">Role</span>
              <span className="col-span-2">Difficulty</span>
              <span className="col-span-2">Status</span>
              <span className="col-span-2">Date</span>
              <span className="col-span-1 text-right">Score</span>
              <span className="col-span-1" />
            </div>

            {/* Rows */}
            <div className="divide-y divide-[#1e2536]">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => router.push(`/results/${item.id}`)}
                  className="grid grid-cols-12 px-5 py-4 items-center hover:bg-[#1b1b22] cursor-pointer transition"
                >
                  {/* Role */}
                  <div className="col-span-4">
                    <p className="font-medium text-sm">{item.role || "Unknown"}</p>
                  </div>

                  {/* Difficulty */}
                  <div className="col-span-2">
                    <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded text-xs">
                      {item.difficulty || "Medium"}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="col-span-2">
                    <span className={`px-2 py-0.5 rounded text-xs ${statusBadge(item.status)}`}>
                      {item.status === "completed" ? "Completed" : "In Progress"}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="col-span-2 flex items-center gap-1 text-xs text-gray-400">
                    <Calendar size={12} />
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString("en-IN", {
                          day: "numeric", month: "short", year: "numeric"
                        })
                      : "—"}
                  </div>

                  {/* Score */}
                  <div className="col-span-1 text-right">
                    <span className={`text-sm font-semibold ${scoreColor(item.score)}`}>
                      {item.score || 0}
                    </span>
                  </div>

                  {/* Arrow */}
                  <div className="col-span-1 flex justify-end">
                    <ChevronRight size={16} className="text-gray-500" />
                  </div>
                </div>
              ))}
            </div>

            {/* Footer count */}
            <div className="px-5 py-3 border-t border-[#1e2536] text-xs text-gray-500 flex items-center gap-1">
              <BarChart2 size={12} />
              {filtered.length} interview{filtered.length !== 1 ? "s" : ""}
              {search && ` matching "${search}"`}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}