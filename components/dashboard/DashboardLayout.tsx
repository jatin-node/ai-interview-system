import { ReactNode } from "react"

export function DashboardLayout({ children }: { children: ReactNode }) {

  return (

    <div className="min-h-screen bg-gray-100">

      <nav className="bg-white border-b px-8 py-4 flex justify-between">

        <h1 className="font-semibold">
          AI Interview System
        </h1>

        <div className="flex gap-6 text-sm">

          <a href="/dashboard">Dashboard</a>
          <a href="/interviews">Interviews</a>
          <a href="/results">Results</a>

        </div>

      </nav>

      <main className="max-w-6xl mx-auto py-10 px-6">

        {children}

      </main>

    </div>

  )

}