"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { ChevronRight, CheckCircle, SkipForward } from "lucide-react"
import InterviewRecorder, { RecorderHandle } from "@/components/InterviewRecorder"
import { interviewService } from "@/services/interviewService"


type Question = {
  question_number: number
  question_text: string
  transcript?: string
  video_url?: string
}

type SavedAnswer = {
  question_number: number
  transcript: string
  duration_seconds: number
  skipped: boolean
}

export default function InterviewPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.sessionId as string

  const recorderRef = useRef<RecorderHandle | null>(null)
  const recognitionRef = useRef<any>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const typewriterRef = useRef<NodeJS.Timeout | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioLevelRef = useRef<NodeJS.Timeout | null>(null)
  const recordingStartedRef = useRef(false) // ← one recording per interview

  const [questions, setQuestions] = useState<Question[]>([])
  const [current, setCurrent] = useState(0)
  const [displayedText, setDisplayedText] = useState("")
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [interimTranscript, setInterimTranscript] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [recordingError, setRecordingError] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [timer, setTimer] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const [audioLevel, setAudioLevel] = useState<number[]>(Array(20).fill(2))
  const [answers, setAnswers] = useState<SavedAnswer[]>([])
  const [finished, setFinished] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [saving, setSaving] = useState(false)

  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

  const token = typeof window !== "undefined"
    ? localStorage.getItem("access_token") : null

  // ── Load session ──────────────────────────────────────────
  useEffect(() => {
    if (!sessionId || sessionId === "undefined") {
      setError("Invalid session ID")
      setLoading(false)
      return
    }

    async function loadSession() {
      try {
        const res = await fetch(
          `${api}/interviews/${sessionId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        if (!res.ok) {
          setError("Failed to load session")
          setLoading(false)
          return
        }
        const data = await res.json()

        if (data.questions) {
          setQuestions(data.questions)

          // RESUME LOGIC 
          const index = data.current_question_index || 0

          // convert to 0-based index safely
          const resumeIndex = index > 0 ? index : 0

          console.log("RESUME FROM:", resumeIndex)

          setCurrent(resumeIndex)
        }
      } catch {
        setError("Failed to load interview session")
      } finally {
        setLoading(false)
      }
    }

    loadSession()
  }, [sessionId])

  // ── Audio waveform bars ───────────────────────────────────
  useEffect(() => {
    function update() {
      if (!analyserRef.current || !isListening) {
        setAudioLevel(Array(20).fill(2))
        return
      }
      const data = new Uint8Array(analyserRef.current.frequencyBinCount)
      analyserRef.current.getByteFrequencyData(data)
      const bars = Array.from({ length: 20 }, (_, i) => {
        const val = data[Math.floor(i * data.length / 20)]
        return Math.max(2, (val / 255) * 48)
      })
      setAudioLevel(bars)
    }
    audioLevelRef.current = setInterval(update, 50)
    return () => {
      if (audioLevelRef.current) clearInterval(audioLevelRef.current)
    }
  }, [isListening])

  // ── Auto-start speech recognition ────────────────────────
  const startAutoListening = useCallback(() => {
    const SR = (window as any).SpeechRecognition
      || (window as any).webkitSpeechRecognition
    if (!SR) return

    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = "en-US"
    rec.maxAlternatives = 3

    rec.onresult = (event: any) => {
      let finalChunk = ""
      let interimChunk = ""

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const text = result[0].transcript

        if (result.isFinal) {
          finalChunk += text + " "
        } else {
          interimChunk += text
        }
      }

      // ✅ STORE ONLY FINAL (permanent)
      if (finalChunk) {
        setTranscript(prev => (prev + " " + finalChunk).trim())
      }

      // ✅ SHOW INTERIM (temporary UI)
      setInterimTranscript(interimChunk)
    }

    rec.onerror = (e: any) => {
      if (e.error === "no-speech") {
        try { rec.start() } catch { }
        return
      }
      setIsListening(false)
    }

    rec.onend = () => {
      // keep restarting so it listens until user moves on
      if (recognitionRef.current) {
        try { rec.start() } catch { }
      }
    }

    recognitionRef.current = rec
    rec.start()
    setIsListening(true)
  }, [])

  // ── Stop recognition ──────────────────────────────────────
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null // prevent auto-restart
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  // ── Typewriter + speech + auto-listen ────────────────────
// ── Typewriter + speech + auto-listen ────────────────────
  useEffect(() => {
    if (!questions[current]) return

    setDisplayedText("")
    setTranscript("")
    setInterimTranscript("")
    setTimer(0)
    setTimerRunning(false)
    setIsSpeaking(true)

    stopListening()

    const fullText = questions[current].question_text

    speechSynthesis.cancel()
    if (typewriterRef.current) clearInterval(typewriterRef.current)

    // typewriter
    let charIndex = 0
    typewriterRef.current = setInterval(() => {
      charIndex++
      setDisplayedText(fullText.slice(0, charIndex))
      if (charIndex >= fullText.length) {
        if (typewriterRef.current) clearInterval(typewriterRef.current)
      }
    }, 38)

    // speak
    const utterance = new SpeechSynthesisUtterance(fullText)
    utterance.rate = 0.92

    // 🔥 START RECORDING the moment AI starts speaking Q1
    utterance.onstart = async () => {
      if (!recordingStartedRef.current && recorderRef.current) {
        const started = await recorderRef.current.startRecording()
        if (started) {
          recordingStartedRef.current = true

          // ── Hook up audio analyser for waveform visualization ──
          const stream = recorderRef.current.getStream()
          if (stream) {
            const audioCtx = new AudioContext()
            const source = audioCtx.createMediaStreamSource(stream)
            const analyser = audioCtx.createAnalyser()
            analyser.fftSize = 256
            source.connect(analyser)
            analyserRef.current = analyser
          }
        } else {
          setRecordingError("Camera/mic access failed.")
        }
      }
    }

    utterance.onend = async () => {
      setIsSpeaking(false)
      await new Promise(res => setTimeout(res, 500))
      setTimerRunning(true)
      startAutoListening()
    }

    speechSynthesis.speak(utterance)

    return () => {
      speechSynthesis.cancel()
      if (typewriterRef.current) clearInterval(typewriterRef.current)
      setIsSpeaking(false)
      setTimerRunning(false)
    }
  }, [current, questions])



  // ── Timer ─────────────────────────────────────────────────
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [timerRunning])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    return `${m}:${(s % 60).toString().padStart(2, "0")}`
  }

  // ── Save answer to backend ────────────────────────────────
  const saveAnswer = useCallback(async (
    qNum: number,
    text: string,
    duration: number,
    skipped = false
  ) => {
    try {
      await fetch(
        `${api}/interviews/${sessionId}/answer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            question_number: qNum,
            transcript: skipped ? "[SKIPPED]" : text.trim(),
            duration_seconds: duration
          })
        }
      )
      setAnswers(prev => {
        const updated = prev.filter(a => a.question_number !== qNum)
        return [...updated, {
          question_number: qNum,
          transcript: text.trim(),
          duration_seconds: duration,
          skipped
        }]
      })
    } catch (err) {
      console.error("Failed to save answer:", err)
    }
  }, [sessionId, token])

  // ── Move to next question ─────────────────────────────────
  const moveToNext = useCallback(async (skipped = false) => {
    stopListening()
    setTimerRunning(false)
    speechSynthesis.cancel()
    if (typewriterRef.current) clearInterval(typewriterRef.current)

    const currentIndex = current

    const fullTranscript = (transcript + " " + interimTranscript).trim()

    console.log("Saving Q:", currentIndex, fullTranscript)

    // recording continues — no stop per question
    // const blob = recorderRef.current ? await recorderRef.current.stopRecording() : null
    // const uploadPromise = uploadQuestionRecording(questions[currentIndex].question_number, blob)

    await saveAnswer(
      questions[currentIndex].question_number,
      fullTranscript,
      timer,
      skipped
    )

    // uploadPromise.catch(() => {
    //   // already handled in uploadQuestionRecording
    // })

    if (current < questions.length - 1) {
      setCurrent(c => c + 1)
    }
  }, [stopListening, transcript, interimTranscript, timer, current, questions, saveAnswer])

  // ── Finish interview ──────────────────────────────────────
  const finishInterview = useCallback(async () => {
    stopListening()
    setTimerRunning(false)
    speechSynthesis.cancel()
    setSaving(true)

    // save last answer
    const currentIndex = current

    const fullTranscript = (transcript + " " + interimTranscript).trim()

    console.log("Final Saving:", currentIndex, fullTranscript)

    // Stop the one recording and upload at session level
    const blob = recorderRef.current ? await recorderRef.current.stopRecording() : null
    if (blob && blob.size > 0) {
      const file = new File([blob], `session-${sessionId}.webm`, { type: "video/webm" })
      interviewService.uploadSessionRecording(sessionId, file).catch(console.error)
    }

    await saveAnswer(
      questions[currentIndex].question_number,
      fullTranscript,
      timer
    )

    // use saved answers state instead
    const answersArray = answers
      .sort((a, b) => a.question_number - b.question_number)
      .map(a => a.transcript)

    // 🔥 FIXED API CALL
    const res = await fetch(
      `${api}/interviews/complete/${sessionId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ answers: answersArray })
      }
    )

    await res.json()

    setSaving(false)

    // Immediately go to results page
    router.push(`/results/${sessionId}`)

  }, [
    stopListening,
    transcript,
    interimTranscript,
    timer,
    current,
    questions,
    saveAnswer,
    answers,
    sessionId,
    token
  ])

  // ── Screens ───────────────────────────────────────────────
  //   if (loading) return (
  //     <div className="h-screen flex items-center justify-center bg-black text-white">
  //       <div className="flex flex-col items-center gap-3">
  //         <svg className="animate-spin h-8 w-8 text-blue-400" fill="none" viewBox="0 0 24 24">
  //           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
  //           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
  //         </svg>
  //         <p className="text-gray-400 text-sm">Loading interview...</p>
  //       </div>
  //     </div>
  //   )

  //   if (error) return (
  //     <div className="h-screen flex items-center justify-center bg-black text-white">
  //       <div className="text-center">
  //         <p className="text-red-400 mb-4">{error}</p>
  //         <a href="/dashboard" className="text-blue-400 underline">Back to Dashboard</a>
  //       </div>
  //     </div>
  //   )

  // if (result) return (
  //   <div className="min-h-screen bg-[#0C0C0D] text-white p-8">

  //     <h1 className="text-3xl font-bold mb-6">
  //       Interview Result
  //     </h1>

  //     <div className="mb-6 space-y-2">
  //       <p>Final Score: <b>{result.final_score}</b></p>
  //       <p>Content Score: <b>{result.average_content_score}</b></p>
  //       <p>Confidence Score: <b>{result.average_confidence_score}</b></p>
  //     </div>

  //     <div className="space-y-4">
  //       {result.questions?.map((q: any, i: number) => (
  //         <div key={i} className="border border-[#2a2a35] p-4 rounded-lg">

  //           <p className="font-semibold">
  //             Q{i + 1}: {q.question_text}
  //           </p>

  //           <p className="text-sm mt-2 text-gray-400">
  //             Your Answer: {q.transcript}
  //           </p>

  //           <p className="text-sm mt-2 text-blue-400">
  //             Score: {q.question_score}
  //           </p>

  //           <p className="text-sm mt-2 text-green-400">
  //             Feedback: {q.feedback}
  //           </p>

  //         </div>
  //       ))}
  //     </div>

  //     <button
  //       onClick={() => router.push("/dashboard")}
  //       className="mt-8 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg"
  //     >
  //       Back to Dashboard
  //     </button>

  //   </div>
  // )

  const isLastQuestion = current === questions.length - 1
  const answeredCount = answers.filter(a => !a.skipped).length
  const skippedCount = answers.filter(a => a.skipped).length

  // ── Main UI ───────────────────────────────────────────────
  if (saving) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0C0C0D] text-white z-[9999]">
        <div className="flex flex-col items-center gap-6 max-w-md">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-spin" style={{ backgroundClip: 'padding-box', padding: '2px' }}></div>
            <div className="absolute inset-2 bg-[#0C0C0D] rounded-full"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <svg className="w-10 h-10 text-blue-400 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 1 1 0 000 2H4v8a2 2 0 002 2h8a2 2 0 002-2V5h-2a1 1 0 100-2 2 2 0 012 2v8a4 4 0 01-4 4H8a4 4 0 01-4-4V5z" />
              </svg>
            </div>
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-3">Finalizing Interview</h2>
            <p className="text-gray-400 text-sm mb-4">
              Your answers are being saved and evaluated...
            </p>
            <div className="space-y-2 text-xs text-gray-500">
              <p>✓ Saving responses</p>
              <p className="animate-pulse">⏳ Running AI evaluation</p>
              <p>⋯ Analyzing linguistic features</p>
            </div>
          </div>
          <div className="w-full bg-[#1a1a1f] rounded-full h-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 animate-pulse" style={{ width: '70%' }}></div>
          </div>
          <p className="text-xs text-gray-500">Redirecting to results...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex bg-[#0C0C0D] text-white overflow-hidden">

      {/* ── Camera + recorder ── */}
      <div className="relative w-[75%] bg-black">
        <InterviewRecorder ref={recorderRef} />

        {/* REC badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full text-sm">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          REC
        </div>

        {/* Timer */}
        {timerRunning && (
          <div className="absolute top-4 right-4 bg-black/60 px-3 py-1.5 rounded-full text-sm font-mono">
            {formatTime(timer)}
          </div>
        )}

        {/* Waveform while listening */}
        {isListening && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-end gap-[3px] bg-black/70 px-5 py-3 rounded-xl">
            {audioLevel.map((h, i) => (
              <div
                key={i}
                className="w-1.5 bg-blue-400 rounded-full transition-all duration-75"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        )}

        {/* Speaking indicator overlay */}
        {isSpeaking && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/70 px-5 py-2 rounded-xl text-sm text-yellow-400 flex items-center gap-2">
            <span className="animate-pulse">●</span>
            AI is speaking...
          </div>
        )}
      </div>

      {/* ── Side panel ── */}
      <div className="w-[25%] bg-[#16161B] border-l border-[#1e2536] flex flex-col">

        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#1e2536]">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold">AI Interview</h2>
            <span className="text-xs text-gray-500">
              {answeredCount} ans · {skippedCount} skip
            </span>
          </div>
          {recordingError && (
            <div className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {recordingError}
            </div>
          )}
          {/* Progress bar */}
          <div className="w-full h-1 bg-[#2a2a35] rounded-full mt-2">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${(current / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question + transcript */}
        <div className="px-6 py-5 flex-1 flex flex-col overflow-hidden">

          {/* Question header */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500 uppercase tracking-wide">
              Question {current + 1} of {questions.length}
            </p>
            <div className="flex items-center gap-2">
              {timerRunning && (
                <span className="text-xs font-mono text-blue-400">
                  {formatTime(timer)}
                </span>
              )}
              {isSpeaking && (
                <span className="text-xs text-yellow-400 animate-pulse">
                  Speaking...
                </span>
              )}
              {isListening && !isSpeaking && (
                <span className="text-xs text-green-400 animate-pulse">
                  ● Listening
                </span>
              )}
            </div>
          </div>

          {/* Typewriter text */}
          <div className="text-sm font-semibold leading-relaxed text-white min-h-[60px]">
            {displayedText}
            {displayedText.length < (questions[current]?.question_text.length ?? 0) && (
              <span className="animate-pulse text-blue-400">|</span>
            )}
          </div>

          {/* Transcript box */}
          <div className="mt-5 flex-1 overflow-y-auto">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
              Your Answer
            </p>
            <div className="bg-[#0f0f14] rounded-lg p-3 min-h-[100px] text-sm leading-relaxed">
              {transcript
                ? <span className="text-gray-200">{transcript}</span>
                : null}
              {interimTranscript
                ? <span className="text-gray-500 italic"> {interimTranscript}</span>
                : null}
              {!transcript && !interimTranscript && (
                <span className="text-gray-600">
                  {isSpeaking
                    ? "Listen to the question..."
                    : isListening
                      ? "Listening to your answer..."
                      : "Preparing..."}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Buttons — NO start/stop, just Skip + Next/Finish */}
        <div className="px-6 pb-6 pt-4 border-t border-[#1e2536] flex flex-col gap-2">

          {/* Skip */}
          <button
            onClick={() => moveToNext(true)}
            disabled={isLastQuestion || isSpeaking}
            className="w-full py-2 rounded-lg text-sm flex items-center justify-center gap-2 text-gray-400 hover:text-white border border-[#2a2a35] hover:bg-[#1a1a22] disabled:opacity-30 transition"
          >
            <SkipForward size={14} />
            Skip Question
          </button>

          {/* Next / Finish */}
          {isLastQuestion ? (
            <button
              onClick={finishInterview}
              disabled={saving || isSpeaking}
              className="w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 transition"
            >
              <CheckCircle size={16} />
              {saving ? "Saving..." : "Finish Interview"}
            </button>
          ) : (
            <button
              onClick={() => moveToNext(false)}
              disabled={isSpeaking}
              className="w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 border border-[#2a2a35] hover:bg-[#1a1a22] disabled:opacity-40 transition"
            >
              Next Question <ChevronRight size={16} />
            </button>
          )}

        </div>
      </div>
    </div>
  )
}