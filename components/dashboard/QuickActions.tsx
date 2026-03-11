import { useRouter } from "next/navigation"
import { Play, Upload, History } from "lucide-react"

export default function QuickActions() {

    const router = useRouter()

    return (

        <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-6">

            <h2 className="text-lg font-semibold mb-4">
                Quick Actions
            </h2>

            <div className="space-y-3">

                <button
                    onClick={() => router.push("/interview/start")}
                    className="flex items-center gap-3 w-full bg-blue-600 hover:bg-blue-700 transition rounded-lg p-4"
                >

                    <Play size={18} />

                    <div className="text-left">

                        <p className="font-medium">
                            Start Interview
                        </p>

                        <p className="text-xs text-blue-200">
                            Begin a new practice session
                        </p>

                    </div>

                </button>


                <button
                    onClick={() => router.push("/resume")}
                    className="flex items-center gap-3 w-full border border-[#1e2536] rounded-lg p-4 hover:bg-[#1a2030]"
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


                <button
                    onClick={() => router.push("/history")}
                    className="flex items-center gap-3 w-full border border-[#1e2536] rounded-lg p-4 hover:bg-[#1a2030]"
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