'use client'

import { useState, useCallback, useRef } from 'react'
import { toast } from 'sonner'

interface UseVoiceRecordingOptions {
    onTranscription?: (text: string) => void
    maxDurationMs?: number
}

/**
 * Hook for voice recording functionality
 * 
 * Handles:
 * - Starting/stopping voice recording
 * - Audio capture via MediaRecorder API
 * - Placeholder for speech-to-text integration
 */
export function useVoiceRecording({
    onTranscription,
    maxDurationMs = 60000
}: UseVoiceRecordingOptions = {}) {
    const [isRecording, setIsRecording] = useState(false)
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
    const [duration, setDuration] = useState(0)

    const mediaRecorderRef = useRef<MediaRecorder | null>(null)
    const chunksRef = useRef<Blob[]>([])
    const timerRef = useRef<NodeJS.Timeout | null>(null)
    const startTimeRef = useRef<number>(0)

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const mediaRecorder = new MediaRecorder(stream)
            mediaRecorderRef.current = mediaRecorder
            chunksRef.current = []

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data)
                }
            }

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
                setAudioBlob(blob)

                // Stop all tracks
                stream.getTracks().forEach(track => track.stop())

                // TODO: Send to speech-to-text service
                // For now, just show a placeholder message
                toast.info('Voice recording saved. Transcription coming soon.')
            }

            mediaRecorder.start()
            setIsRecording(true)
            startTimeRef.current = Date.now()
            toast.success('Voice recording started')

            // Update duration every second
            timerRef.current = setInterval(() => {
                setDuration(Date.now() - startTimeRef.current)
            }, 1000)

            // Auto-stop after max duration
            setTimeout(() => {
                if (mediaRecorderRef.current?.state === 'recording') {
                    stopRecording()
                    toast.info('Recording stopped (max duration reached)')
                }
            }, maxDurationMs)

        } catch (error) {
            console.error('Error starting recording:', error)
            toast.error('Failed to start recording. Please check microphone permissions.')
        }
    }, [maxDurationMs])

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop()
            setIsRecording(false)

            if (timerRef.current) {
                clearInterval(timerRef.current)
                timerRef.current = null
            }

            toast.success('Voice recording stopped')
        }
    }, [])

    const toggleRecording = useCallback(() => {
        if (isRecording) {
            stopRecording()
        } else {
            startRecording()
        }
    }, [isRecording, startRecording, stopRecording])

    const clearRecording = useCallback(() => {
        setAudioBlob(null)
        setDuration(0)
    }, [])

    return {
        // State
        isRecording,
        audioBlob,
        duration,

        // Actions
        startRecording,
        stopRecording,
        toggleRecording,
        clearRecording,
    }
}
