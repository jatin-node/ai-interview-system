interface Props {
  step: number
}

export default function StepIndicator({ step }: Props) {

  const StepCircle = ({ number }: { number: number }) => {

    const active = step >= number

    return (
      <div
        className={`w-9 h-9 flex items-center justify-center rounded-full
        text-sm font-medium
        ${active
            ? "bg-blue-600 text-white"
            : "bg-[#1e1e23] text-gray-400"}
        `}
      >
        {number}
      </div>
    )
  }

  const Line = ({ active }: { active: boolean }) => (
    <div
      className={`h-[2px] w-16
      ${active ? "bg-blue-600" : "bg-gray-700"}
      `}
    />
  )

  return (

    <div className="flex items-center justify-center gap-4 mb-10">

      <StepCircle number={1} />
      <Line active={step >= 2} />
      <StepCircle number={2} />
      <Line active={step >= 3} />
      <StepCircle number={3} />

    </div>

  )

}