'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "../../components/dashboard/Sidebar"
import StatCard from "../../components/dashboard/StatsCard"
import QuickActions from "../../components/dashboard/QuickActions"
import { authService } from '@/services/authService'
import { interviewService } from '@/services/interviewService'
import { Award } from "lucide-react"

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState({
    total: 0,
    avg: '0',
    best: '0',
    improve: '0',
  })
  const [userName, setUserName] = useState('')
  const [loading, setLoading] = useState(true)
  const [recent, setRecent] = useState<any[]>([])

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push('/login')
      return
    }

    async function load() {
      try {
        const user: any = await authService.getCurrentUser()
        if (user?.name) setUserName(user.name)
        const resp: any = await interviewService.getDashboard()
        setStats({
          total: resp.total_interviews,
          avg: ((resp.average_score || 0) * 100).toFixed(0),
          best:
            resp.last_score != null
              ? ((resp.last_score || 0) * 100).toFixed(0)
              : '0',
          improve: '0',
        })
        setRecent(resp.recent_interviews || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (

    <div className="flex min-h-screen bg-[#0C0C0D] text-white overflow-hidden">

      <Sidebar />

      <div className="flex-1 py-10 px-40 overflow-y-auto min-h-full">

        <h1 className="text-3xl font-semibold mb-2">
          Welcome back{userName ? `, ${userName}` : ''}!
        </h1>

        <p className="text-gray-400 mb-8">
          Track your interview progress and keep improving
        </p>

        {loading && (
          <div className="flex justify-center py-8">
            <svg
              className="animate-spin h-8 w-8 text-gray-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              ></path>
            </svg>
          </div>
        )}

        {/* STATS */}

        <div className="grid grid-cols-4 gap-6 mb-8">

          <StatCard
            title="Total Interviews"
            value={stats.total}
            subtitle="Sessions completed"
          />

          <StatCard
            title="Average Score"
            value={stats.avg}
            subtitle="Out of 100"
          />

          <StatCard
            title="Best Score"
            value={stats.best}
            subtitle="Personal record"
          />

          <StatCard
            title="Improvement"
            value={`${stats.improve}%`}
            subtitle="Recent trend"
          />

        </div>

        <div className="grid grid-cols-3 gap-6">

          {/* RECENT INTERVIEWS */}

          <div className="col-span-2 bg-[#16161B] border border-[#1e2536] rounded-xl p-6">

            <h2 className="text-lg font-semibold mb-4">
              Recent Interviews
            </h2>

            {recent.length === 0 ? (

              <div className="flex flex-col items-center justify-center h-56 text-gray-400">

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-12 w-12 mb-3 opacity-50"
                >
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="6" />
                  <circle cx="12" cy="12" r="2" />
                </svg>

                <p>No interviews yet. Start your first one!</p>

              </div>

            ) : (

              <div className="space-y-3">

                {recent.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center bg-[#1b1b22] hover:bg-[#20202a] transition rounded-lg p-4"
                  >

                    <div>

                      <p className="font-medium">
                        {item.role || "Software Engineer"}
                      </p>

                      <div className="flex items-center gap-2 text-xs text-gray-400">

                        <span>{item.company || "Google"}</span>

                        <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded">
                          {item.difficulty || "Medium"}
                        </span>

                      </div>

                    </div>

                    <div className="flex items-center gap-3">

                      <div className="text-blue-400 text-lg font-semibold">
                        {Math.round((item.score || 0) * 100)}
                      </div>

                      <span className="text-xs text-gray-500">
                        Score
                      </span>

                      <button
                        onClick={() => router.push(`/results/${item.id}`)}
                        className="text-gray-400 hover:text-white"
                      >
                        →
                      </button>

                    </div>

                  </div>
                ))}

              </div>

            )}

          </div>

          {/* QUICK ACTIONS */}

          <QuickActions />

        </div>

        {/* BOTTOM CARD */}

        <div className="mt-8 border border-blue-900/60 rounded-xl p-6
bg-[#0D1118]
shadow-[0_0_30px_rgba(59,130,246,0.08)]">

          <div className="flex items-start gap-4">

            {/* ICON */}

            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-600/10 text-blue-400">

              <Award size={20} />

            </div>

            {/* TEXT */}

            <div>

              <h3 className="text-lg font-semibold">
                Welcome to InterviewAI!
              </h3>

              <p className="text-gray-400 mt-1 text-sm max-w-3xl">
                Start your journey to interview mastery. Our AI coach will help you improve your content,
                confidence, and communication skills through personalized feedback.
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>

  )

}