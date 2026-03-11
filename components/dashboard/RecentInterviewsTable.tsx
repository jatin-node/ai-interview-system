interface Interview {
  id: string
  role: string
  score: number
  created_at: string
}

interface Props {
  interviews: Interview[]
  onView: (id: string) => void
}

export function RecentInterviewsTable({ interviews, onView }: Props) {

  return (

    <div className="bg-white border rounded-xl overflow-hidden">

      <table className="w-full text-left">

        <thead className="bg-gray-50">

          <tr>
            <th className="p-4 text-sm">Role</th>
            <th className="p-4 text-sm">Score</th>
            <th className="p-4 text-sm">Date</th>
            <th className="p-4 text-sm"></th>
          </tr>

        </thead>

        <tbody>

          {interviews.map((i) => (
            <tr key={i.id} className="border-t">

              <td className="p-4">
                {i.role}
              </td>

              <td className="p-4">
                {(i.score * 100).toFixed(0)}%
              </td>

              <td className="p-4">
                {new Date(i.created_at).toLocaleDateString()}
              </td>

              <td className="p-4 text-right">

                <button
                  className="text-indigo-600 hover:underline"
                  onClick={() => onView(i.id)}
                >
                  View
                </button>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>

  )

}