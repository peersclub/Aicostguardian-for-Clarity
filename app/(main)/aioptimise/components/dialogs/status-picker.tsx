import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Smile, X, Clock } from 'lucide-react'
import data from '@emoji-mart/data'
import Picker from '@emoji-mart/react'

interface StatusPickerProps {
    currentStatus?: {
        emoji?: string | null
        text?: string | null
        expiresAt?: string | null
        isDoNotDisturb?: boolean
    }
    onSave: (status: { emoji: string; text: string; expiresAt: string | null; isDoNotDisturb: boolean }) => void
    onClear: () => void
    isOpen: boolean
    onOpenChange: (open: boolean) => void
}

const PRESETS = [
    { emoji: '🗓️', text: 'In a meeting', duration: 60 },
    { emoji: '🚌', text: 'Commuting', duration: 30 },
    { emoji: '🤒', text: 'Sick', duration: 0 }, // 0 means today
    { emoji: '🌴', text: 'Vacationing', duration: 0 },
    { emoji: '💻', text: 'Working remotely', duration: 0 },
]

export function StatusPicker({ currentStatus, onSave, onClear, isOpen, onOpenChange }: StatusPickerProps) {
    const [emoji, setEmoji] = useState(currentStatus?.emoji || '💬')
    const [text, setText] = useState(currentStatus?.text || '')
    const [duration, setDuration] = useState('today')
    const [isDND, setIsDND] = useState(currentStatus?.isDoNotDisturb || false)

    const handleSave = () => {
        let expiresAt: Date | null = null
        const now = new Date()

        if (duration === '30min') {
            expiresAt = new Date(now.getTime() + 30 * 60000)
        } else if (duration === '1hour') {
            expiresAt = new Date(now.getTime() + 60 * 60000)
        } else if (duration === '4hours') {
            expiresAt = new Date(now.getTime() + 4 * 60 * 60000)
        } else if (duration === 'today') {
            expiresAt = new Date(now.setHours(23, 59, 59, 999))
        }

        onSave({
            emoji,
            text,
            expiresAt: expiresAt ? expiresAt.toISOString() : null,
            isDoNotDisturb: isDND
        })
        onOpenChange(false)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-gray-900 border-gray-800 text-gray-100">
                <DialogHeader>
                    <DialogTitle>Set a status</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="flex items-center gap-2">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className="w-12 h-10 p-0 text-xl border-gray-700 bg-gray-800/50">
                                    {emoji}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 border-none" align="start">
                                <Picker
                                    data={data}
                                    onEmojiSelect={(e: any) => setEmoji(e.native)}
                                    theme="dark"
                                />
                            </PopoverContent>
                        </Popover>
                        <Input
                            id="status"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="What's your status?"
                            className="col-span-3 bg-gray-800/50 border-gray-700 text-gray-100"
                        />
                        {text && (
                            <Button variant="ghost" size="icon" onClick={() => setText('')} className="h-10 w-10 text-gray-400 hover:text-white">
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs text-gray-400 font-medium uppercase tracking-wider">Presets</Label>
                        <div className="flex flex-wrap gap-2">
                            {PRESETS.map((preset) => (
                                <button
                                    key={preset.text}
                                    onClick={() => {
                                        setEmoji(preset.emoji)
                                        setText(preset.text)
                                    }}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-800 hover:bg-gray-700 border border-gray-700 transition-colors text-sm"
                                >
                                    <span>{preset.emoji}</span>
                                    <span>{preset.text}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <Label htmlFor="duration">Clear after</Label>
                        </div>
                        <Select value={duration} onValueChange={setDuration}>
                            <SelectTrigger className="w-[180px] bg-gray-800/50 border-gray-700">
                                <SelectValue placeholder="Select duration" />
                            </SelectTrigger>
                            <SelectContent className="bg-white dark:bg-gray-900 border-gray-800">
                                <SelectItem value="30min">30 minutes</SelectItem>
                                <SelectItem value="1hour">1 hour</SelectItem>
                                <SelectItem value="4hours">4 hours</SelectItem>
                                <SelectItem value="today">Today</SelectItem>
                                <SelectItem value="never">Don't clear</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center justify-between py-2 border-t border-gray-800">
                        <div className="space-y-0.5">
                            <Label htmlFor="dnd">Do Not Disturb</Label>
                            <p className="text-xs text-gray-400">Mute all notifications</p>
                        </div>
                        <Switch
                            id="dnd"
                            checked={isDND}
                            onCheckedChange={setIsDND}
                        />
                    </div>
                </div>
                <div className="flex justify-between">
                    <Button variant="ghost" onClick={onClear} className="text-red-400 hover:text-red-300 hover:bg-red-900/20">
                        Clear Status
                    </Button>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => onOpenChange(false)} className="border-gray-700 hover:bg-gray-800">
                            Cancel
                        </Button>
                        <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-500 text-white">
                            Save
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
