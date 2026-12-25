"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Sidebar from "@/components/dashboard/Sidebar"
import StepIndicator from "@/components/interview/StepIndicator"
import { Mic, MicOff, Video, VideoOff, Sparkles, Brain } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

function DeviceCheckContent() {

  const router = useRouter()
  const params = useSearchParams()

  const role = params.get("role") || "Software Engineer"
  const difficulty = params.get("difficulty") || "Medium"
  const difficultyScore = Number(params.get("difficulty_score") || 60)
  const questions = params.get("questions") || 5

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [stream, setStream] = useState<MediaStream | null>(null)
  const [cameraOn, setCameraOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [audioLevel, setAudioLevel] = useState(0)
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([])
  const [mics, setMics] = useState<MediaDeviceInfo[]>([])
  const [selectedCam, setSelectedCam] = useState("")
  const [selectedMic, setSelectedMic] = useState("")

  // ── Loading state ──────────────────────────────────────
  const [starting, setStarting] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)

  const loadingSteps = [
    "Connecting to AI...",
    "Generating your questions...",
    "Personalizing for " + role + "...",
    "Almost ready...",
  ]

  const stopDevices = () => {
    if (!streamRef.current) return
    streamRef.current.getTracks().forEach(track => track.stop())
    streamRef.current = null
  }

  useEffect(() => {
    let audioCtx: AudioContext

    async function init() {
      const devices = await navigator.mediaDevices.enumerateDevices()
      setCameras(devices.filter(d => d.kind === "videoinput"))
      setMics(devices.filter(d => d.kind === "audioinput"))

      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      setStream(media)
      streamRef.current = media

      if (videoRef.current) videoRef.current.srcObject = media

      audioCtx = new AudioContext()
      const source = audioCtx.createMediaStreamSource(media)
      const analyser = audioCtx.createAnalyser()
      source.connect(analyser)
      const data = new Uint8Array(analyser.frequencyBinCount)

      function update() {
        analyser.getByteFrequencyData(data)
        setAudioLevel(data.reduce((a, b) => a + b) / data.length)
        requestAnimationFrame(update)
      }
      update()
    }

    init()
    return () => { stopDevices(); audioCtx?.close() }
  }, [])

  const toggleCamera = () => {
    if (!stream) return
    const track = stream.getVideoTracks()[0]
    track.enabled = !track.enabled
    setCameraOn(track.enabled)
  }

  const toggleMic = () => {
    if (!stream) return
    const track = stream.getAudioTracks()[0]
    track.enabled = !track.enabled
    setMicOn(track.enabled)
  }

  // ── Start interview with loading steps ─────────────────
  const startInterview = async () => {
    const token = localStorage.getItem("access_token")
    if (!token) { router.push("/login"); return }

    stopDevices()
    setStarting(true)
    setLoadingStep(0)

    // cycle through loading messages while API call happens
    const interval = setInterval(() => {
      setLoadingStep(prev => {
        if (prev < loadingSteps.length - 1) return prev + 1
        return prev
      })
    }, 800)

    try {
      const res = await fetch("http://localhost:8000/interviews/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          role,
          difficulty,
          difficulty_score: difficultyScore,
          question_count: Number(questions)
        })
      })

      clearInterval(interval)

      if (!res.ok) {
        const err = await res.json()
        console.error("Failed to start interview:", err)
        setStarting(false)
        return
      }

      const data = await res.json()

      // briefly show "Ready!" before navigating
      setLoadingStep(loadingSteps.length - 1)
      await new Promise(r => setTimeout(r, 400))

      router.push(`/interview/session/${data.session_id}`)

    } catch (err) {
      clearInterval(interval)
      console.error("Error starting interview:", err)
      setStarting(false)
    }
  }

  // ── Loading overlay ────────────────────────────────────
  if (starting) {
    return (
      <div className="fixed inset-0 bg-[#0C0C0D] flex flex-col items-center justify-center z-50 text-white">

        {/* Animated ring */}
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full border-4 border-[#1e2536] flex items-center justify-center">
            <Brain size={36} className="text-blue-400" />
          </div>
          {/* spinning arc */}
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
        </div>

        {/* Step text */}
        <h2 className="text-xl font-semibold mb-2">
          Preparing Your Interview
        </h2>
        <p className="text-blue-400 text-sm mb-8 h-5 transition-all duration-300">
          {loadingSteps[loadingStep]}
        </p>

        {/* Progress dots */}
        <div className="flex gap-2">
          {loadingSteps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i <= loadingStep
                  ? "w-6 bg-blue-500"
                  : "w-1.5 bg-[#2a2a35]"
              }`}
            />
          ))}
        </div>

        {/* Role summary */}
        <div className="mt-12 flex items-center gap-3 bg-[#16161B] border border-[#1e2536] rounded-xl px-6 py-3 text-sm text-gray-400">
          <Sparkles size={14} className="text-blue-400" />
          <span>{role}</span>
          <span className="text-[#2a2a35]">·</span>
          <span>{difficulty} ({difficultyScore}/100)</span>
          <span className="text-[#2a2a35]">·</span>
          <span>{questions} questions</span>
        </div>

      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#0C0C0D] text-white">
      <Sidebar />

      <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-8 py-8">
        <h1 className="text-3xl sm:text-4xl font-bold">Setup Your Interview</h1>
        <p className="text-gray-400 mt-2 mb-8">Check your camera and microphone before starting</p>

        <StepIndicator step={3} />

        <div className="bg-[#16161B] border border-[#1e2536] rounded-xl p-6 sm:p-8">

          {/* VIDEO PREVIEW */}
          <div className="relative rounded-lg overflow-hidden border border-[#2a2a35]">
            <video ref={videoRef} autoPlay muted className="w-full h-[340px] sm:h-[380px] object-cover" />
            {!cameraOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                Camera Off
              </div>
            )}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4 bg-black/60 backdrop-blur px-4 py-2 rounded-lg">
              <button onClick={toggleMic} className={`cursor-pointer p-2 rounded transition ${micOn ? "text-white" : "text-red-500"}`}>
                {micOn ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button onClick={toggleCamera} className={`cursor-pointer p-2 rounded transition ${cameraOn ? "text-white" : "text-red-500"}`}>
                {cameraOn ? <Video size={20} /> : <VideoOff size={20} />}
              </button>
            </div>
          </div>

          {/* DEVICE SELECTORS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 mb-8">
            <select value={selectedMic} onChange={e => setSelectedMic(e.target.value)} className="w-full bg-[#0f0f14] border border-[#2a2a35] rounded-lg px-4 py-2">
              <option>Select Microphone</option>
              {mics.map(m => <option key={m.deviceId} value={m.deviceId}>{m.label || "Microphone"}</option>)}
            </select>
            <select value={selectedCam} onChange={e => setSelectedCam(e.target.value)} className="w-full bg-[#0f0f14] border border-[#2a2a35] rounded-lg px-4 py-2">
              <option>Select Camera</option>
              {cameras.map(c => <option key={c.deviceId} value={c.deviceId}>{c.label || "Camera"}</option>)}
            </select>
          </div>

          {/* MIC LEVEL */}
          <div className="mb-8">
            <p className="text-sm text-gray-400 mb-2">Microphone Level</p>
            <div className="w-full h-2 bg-[#2a2a35] rounded">
              <div style={{ width: `${Math.min(audioLevel * 2, 100)}%` }} className="h-full bg-green-500 rounded transition-all" />
            </div>
          </div>

          {/* SUMMARY */}
          <div className="border border-[#2a2a35] rounded-lg p-5 mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-blue-400" size={18} />
              <h3 className="font-semibold">Interview Summary</h3>
            </div>
            <p className="text-sm text-gray-300">Role: <span className="font-medium">{role}</span></p>
            <p className="text-sm text-gray-300">Difficulty: <span className="font-medium">{difficulty}</span></p>
            <p className="text-sm text-gray-300">Questions: <span className="font-medium">{questions}</span></p>
          </div>

          {/* FOOTER */}
          <div className="flex justify-between">
            <button onClick={() => { stopDevices(); router.back() }} className="px-4 py-2 border border-[#2a2a35] rounded-lg hover:bg-[#1a1a22]">
              Back
            </button>
            <button onClick={startInterview} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg">
              Start Interview
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}

export default function DeviceCheckPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0C0C0D] flex items-center justify-center text-white">
        Loading device setup...
      </div>
    }>
      <DeviceCheckContent />
    </Suspense>
  )
}