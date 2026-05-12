"use client"

import { forwardRef, useEffect, useImperativeHandle } from "react"
import { useRecorder, type RecorderHandle } from "@/hooks/useRecorder"

export type { RecorderHandle } from "@/hooks/useRecorder"

export interface InterviewRecorderProps {
  maxSizeBytes?: number
  onError?: (message: string) => void
}

const InterviewRecorder = forwardRef<RecorderHandle, InterviewRecorderProps>(
  ({ maxSizeBytes = 30_000_000, onError }, ref) => {

    const {
      videoRef,
      startRecording,
      stopRecording,
      isReady,
      isRecording,
      error,
      cleanup,
      getStream,
    } = useRecorder({ maxSizeBytes })

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        cleanup()
      }
    }, [cleanup])

    // Forward errors to parent
    useEffect(() => {
      if (error && onError) {
        onError(error)
      }
    }, [error, onError])

    // Expose recorder functions to parent (page.tsx)
    useImperativeHandle(ref, () => ({
      startRecording,
      stopRecording,
      isReady,
      isRecording,
      error,
      cleanup,
      getStream,
    }), [startRecording, stopRecording, isReady, isRecording, error, cleanup, getStream])

    return (
      <div className="relative h-full w-full bg-black overflow-hidden">

        {/* Camera preview */}
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

        {/* Status panel */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2 text-xs text-gray-200">

          {error ? (
            <div className="rounded-2xl bg-red-500/15 border border-red-500/30 px-3 py-2 text-red-200">
              {error}
            </div>
          ) : isReady ? (
            <div className="flex items-center justify-between rounded-2xl bg-black/60 border border-white/10 px-3 py-2">
              <span>
                {isRecording ? "Recording live" : "Ready to record"}
              </span>

              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  isRecording
                    ? "bg-red-500 text-white"
                    : "bg-white/10 text-gray-200"
                }`}
              >
                {isRecording ? "REC" : "Idle"}
              </span>
            </div>
          ) : (
            <div className="rounded-2xl bg-black/60 border border-white/10 px-3 py-2 text-gray-300">
              Waiting for camera and microphone permission...
            </div>
          )}

        </div>
      </div>
    )
  }
)

InterviewRecorder.displayName = "InterviewRecorder"

export default InterviewRecorder