import { Target, TrendingUp, Award, Clock } from "lucide-react"

interface Props {
  title: string
  value: number | string
  subtitle: string
}

export default function StatCard({ title, value, subtitle }: Props) {

  function getIcon() {

    switch (title) {

      case "Total Interviews":
        return <Target size={18} className="text-blue-400" />

      case "Average Score":
        return <TrendingUp size={18} className="text-blue-400" />

      case "Best Score":
        return <Award size={18} className="text-blue-400" />

      default:
        return <Clock size={18} className="text-blue-400" />

    }

  }

  return (

    <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-6 flex justify-between items-start">

      <div>

        <p className="text-gray-400 text-sm mb-2">
          {title}
        </p>

        <h3 className="text-2xl font-semibold mb-1">
          {value}
        </h3>

        <p className="text-xs text-gray-500">
          {subtitle}
        </p>

      </div>

      {getIcon()}

    </div>

  )

}