"use client"

import { useState } from "react"
import Sidebar from "@/components/dashboard/Sidebar"
import { Briefcase } from "lucide-react"
import { useRouter } from "next/navigation"
import StepIndicator from "@/components/interview/StepIndicator"

export default function InterviewSetupPage() {

  const router = useRouter()

  const roles = [
    "Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Data Scientist",
    "DevOps Engineer",
    "Product Manager",
    "System Architect",
    "Custom Role"
  ]

  const [selectedRole, setSelectedRole] = useState("")
  const [customRole, setCustomRole] = useState("")

  const handleNext = () => {

    const role =
      selectedRole === "Custom Role"
        ? customRole.trim()
        : selectedRole

    if (!role) return

    router.push(`/interview/setup/difficulty?role=${encodeURIComponent(role)}`)
  }

  const isNextDisabled =
    !selectedRole ||
    (selectedRole === "Custom Role" && !customRole.trim())

  return (

    <div className="flex min-h-screen bg-[#0C0C0D] text-white">

      <Sidebar />

      {/* MAIN */}

      <div className="flex-1 px-4 sm:px-8 md:px-10 py-8 max-w-5xl mx-auto w-full">

        {/* HEADER */}

        <div className="mb-10">

          <h1 className="text-3xl sm:text-4xl font-bold">
            Setup Your Interview
          </h1>

          <p className="text-gray-400 mt-2 text-sm sm:text-base">
            Configure your practice session to match real interview conditions
          </p>

        </div>


        {/* STEP INDICATOR */}
        <StepIndicator step={1} />
        {/* <div className="flex justify-center items-center gap-4 sm:gap-6 mb-10">

        <div className="flex items-center gap-3">

          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-medium">
            1
          </div>

          <div className="w-10 sm:w-16 h-[2px] bg-gray-700"/>

        </div>

        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-medium">
          2
        </div>

        <div className="w-10 sm:w-16 h-[2px] bg-gray-700"/>

        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-medium">
          3
        </div>

      </div> */}


        {/* CARD */}

        <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-6 sm:p-8">

          {/* TITLE */}

          <div className="flex items-center gap-3 mb-2">

            <Briefcase className="text-blue-400" />

            <h2 className="text-xl sm:text-2xl font-semibold">
              Select Role
            </h2>

          </div>

          <p className="text-gray-400 text-sm mb-6">
            What position are you interviewing for?
          </p>


          {/* ROLE GRID */}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {roles.map(role => (

              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                className={`cursor-pointer border rounded-lg py-3 px-4 text-left transition-all duration-150
              ${selectedRole === role
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-[#2a2a35] hover:border-blue-500 hover:bg-[#1a1a22]"
                  }`}
              >

                {role}

              </button>

            ))}

          </div>


          {/* CUSTOM ROLE */}

          {selectedRole === "Custom Role" && (

            <div className="mt-6">

              <label className="text-sm text-gray-300">
                Enter Custom Role
              </label>

              <input
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="e.g., ML Engineer, Security Analyst..."
                className="w-full mt-2 px-4 py-2 rounded-lg bg-[#0f0f14] border border-[#2a2a35] focus:outline-none focus:border-blue-500"
              />

            </div>

          )}


          {/* FOOTER */}

          <div className="flex justify-between items-center mt-8">

            <button
              onClick={() => router.push("/dashboard")}
              className="px-4 py-2 border border-[#2a2a35] rounded-lg hover:bg-[#1a1a22]"
            >
              Cancel
            </button>

            <button
              onClick={handleNext}
              disabled={isNextDisabled}
              className={`cursor-pointer px-6 py-2 rounded-lg transition
            ${isNextDisabled
                  ? "bg-blue-600/40 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
              Next
            </button>

          </div>

        </div>

      </div>

    </div>

  )

}