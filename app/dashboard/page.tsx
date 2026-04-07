'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "../../components/dashboard/Sidebar"
import StatCard from "../../components/dashboard/StatsCard"
import QuickActions from "../../components/dashboard/QuickActions"
import { authService } from '@/services/authService'
import { interviewService } from '@/services/interviewService'
import { Award, ChevronRight, TrendingUp, TrendingDown, Minus } from "lucide-react"

const SHOW_COUNT = 3  // interviews shown before "Show More"

export default function DashboardPage() {
  const router = useRouter()


  const [stats, setStats] = useState({
    total: 0,
    avg: 0,
    best: 0,
    improvement: 0,
  })
  const [userName, setUserName] = useState('')
  const [loading, setLoading] = useState(true)
  const [recent, setRecent] = useState<any[]>([])
  const [showAll, setShowAll] = useState(false)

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
          total: resp.total_interviews ?? 0,
          avg: resp.average_score ?? 0,
          best: resp.best_score ?? 0,
          improvement: resp.improvement ?? 0,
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

  const displayed = showAll ? recent : recent.slice(0, SHOW_COUNT)
  // const hasMore = recent.length > SHOW_COUNT

  const ImprovementIcon = stats.improvement > 0
    ? TrendingUp
    : stats.improvement < 0
      ? TrendingDown
      : Minus

  const improvementColor = stats.improvement > 0
    ? "text-green-400"
    : stats.improvement < 0
      ? "text-red-400"
      : "text-gray-400"

  return (
    <div className="flex flex-col sm:flex-row min-h-screen bg-[#0C0C0D] text-white overflow-hidden">
      <Sidebar />

      {loading ? (
        <div className="w-full flex justify-center items-center py-8">
          <svg className="animate-spin h-8 w-8 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </div>
      ) : (

        <div className="flex-1 py-10 px-6 2xl:px-40 overflow-y-auto min-h-full">

          <h1 className="text-3xl font-semibold mb-2">
            Welcome back{userName ? `, ${userName}` : ''}!
          </h1>
          <p className="text-gray-400 mb-8">
            Track your interview progress and keep improving
          </p>

          {/* STATS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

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

            {/* Improvement with trend icon */}
            <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-5">
              <p className="text-sm text-gray-400 mb-1">Improvement</p>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${improvementColor}`}>
                  {stats.improvement > 0 ? "+" : ""}{stats.improvement}
                </span>
                <ImprovementIcon size={18} className={improvementColor} />
              </div>
              <p className="text-xs text-gray-500 mt-1">vs previous session</p>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* RECENT INTERVIEWS */}
            <div className="col-span-2 bg-[#16161B] border border-[#1e2536] rounded-xl p-6">

              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Recent Interviews</h2>
                {recent.length > 0 && (
                  <button
                    onClick={() => router.push('/history')}
                    className="cursor-pointer text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                  >
                    View all <ChevronRight size={14} />
                  </button>
                )}
              </div>

              {recent.length === 0 ? (

                <div className="flex flex-col items-center justify-center h-56 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-12 mb-3 opacity-50">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                  <p className="mb-3">No interviews yet. Start your first one!</p>
                  {/* <button
                    onClick={() => router.push('/interview/setup')}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm"
                  >
                    Start Interview
                  </button> */}
                </div>

              ) : (

                <>
                  <div className="space-y-3">
                    {displayed.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center bg-[#1b1b22] hover:bg-[#20202a] transition rounded-lg p-4 cursor-pointer"
                        onClick={() => {
                          if (item.status === "active") {
                            router.push(`/interview/session/${item.id}`) // resume
                          } else {
                            router.push(`/results/${item.id}`) // results
                          }
                        }}
                      >
                        <div>
                          <p className="font-medium">{item.role || "Software Engineer"}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                            <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded">
                              {item.difficulty || "Medium"}
                            </span>
                            {item.status === "completed" ? (
                              <span className="px-2 py-0.5 bg-green-600/20 text-green-400 rounded">
                                Completed
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">
                                Resume
                              </span>
                            )}
                            {item.created_at && (
                              <span className="text-gray-600">
                                {new Date(item.created_at).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className={`text-lg font-semibold ${item.score > 70 ? "text-green-400"
                              : item.score > 40 ? "text-yellow-400"
                                : "text-gray-400"
                              }`}>
                              {item.score || 0}
                            </div>
                            <div className="text-xs text-gray-500">Score</div>
                          </div>
                          <ChevronRight size={16} className="text-gray-500" />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Show more / less */}
                  {/* {hasMore && (
                    <button
                      onClick={() => showAll ? setShowAll(false) : router.push('/history')}
                      className="w-full mt-4 py-2 text-sm text-gray-400 hover:text-white border border-[#2a2a35] rounded-lg hover:bg-[#1a1a22] transition"
                    >
                      {showAll
                        ? "Show Less"
                        : `Show All ${recent.length} Interviews →`}
                    </button>
                  )} */}
                </>

              )}
            </div>

            <QuickActions />
          </div>

          {/* BOTTOM CARD */}
          <div className="mt-8 border border-blue-900/60 rounded-xl p-6 bg-[#0D1118] shadow-[0_0_30px_rgba(59,130,246,0.08)]">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-600/10 text-blue-400">
                <Award size={20} />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Welcome to InterviewAI!</h3>
                <p className="text-gray-400 mt-1 text-sm max-w-3xl">
                  Start your journey to interview mastery. Our AI coach will help you improve your
                  content, confidence, and communication skills through personalized feedback.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  )
}