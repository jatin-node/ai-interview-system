"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export type RecorderHandle = {
  startRecording: () => Promise<boolean>
  stopRecording: () => Promise<Blob | null>
  isReady: boolean
  isRecording: boolean
  error: string | null
  cleanup: () => void
  getStream: () => MediaStream | null
}

type RecorderOptions = {
  maxSizeBytes?: number
}

export function useRecorder({ maxSizeBytes = 30_000_000 }: RecorderOptions = {}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const [isReady, setIsReady] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cleanup = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    recorderRef.current = null
    setIsReady(false)
    setIsRecording(false)
  }, [])

  useEffect(() => {
    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        })
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
        setIsReady(true)
      } catch (err) {
        console.error(err)
        setError("Camera/Mic permission denied")
      }
    }
    init()
    return () => { cleanup() }
  }, [cleanup])

  const startRecording = useCallback(async (): Promise<boolean> => {
    try {
      if (!streamRef.current) {
        setError("Stream not initialized")
        return false
      }

      chunksRef.current = []

      const mimeType = [
        "video/webm;codecs=vp8,opus",
        "video/webm;codecs=vp9,opus",
        "video/webm",
        "video/mp4",
      ].find(t => MediaRecorder.isTypeSupported(t)) ?? ""

      const recorder = new MediaRecorder(streamRef.current, {
        ...(mimeType ? { mimeType } : {}),
      })

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      recorder.start(1000) // chunk every second — critical for reliability
      recorderRef.current = recorder
      setIsRecording(true)
      return true
    } catch (err) {
      console.error(err)
      setError("Failed to start recording")
      return false
    }
  }, [])

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const recorder = recorderRef.current
      if (!recorder) { resolve(null); return }

      recorder.onstop = async () => {
        await new Promise(r => setTimeout(r, 200))
        const mimeType = recorder.mimeType || "video/webm"
        const blob = new Blob(chunksRef.current, { type: mimeType })
        setIsRecording(false)

        if (blob.size === 0 || blob.size > maxSizeBytes) {
          if (blob.size === 0) setError("Recording was empty")
          resolve(blob.size === 0 ? null : blob)
          return
        }
        resolve(blob)
      }

      recorder.stop()
    })
  }, [maxSizeBytes])

  return {
    videoRef,
    startRecording,
    stopRecording,
    isReady,
    isRecording,
    error,
    cleanup,
    getStream: () => streamRef.current,
  }
}