import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format, addHours, addDays, nextMonday } from 'date-fns'
import { Calendar as CalendarIcon, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ReminderDialogProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    onSetReminder: (date: Date) => void
}

export function ReminderDialog({ isOpen, onOpenChange, onSetReminder }: ReminderDialogProps) {
    const [date, setDate] = useState<Date | undefined>(new Date())
    const [time, setTime] = useState<string>('09:00')

    const handleQuickSelect = (type: 'later_today' | 'tomorrow' | 'next_week') => {
        const now = new Date()
        let newDate = now

        switch (type) {
            case 'later_today':
                newDate = addHours(now, 3)
                break
            case 'tomorrow':
                newDate = addDays(now, 1)
                newDate.setHours(9, 0, 0, 0)
                break
            case 'next_week':
                newDate = nextMonday(now)
                newDate.setHours(9, 0, 0, 0)
                break
        }

        onSetReminder(newDate)
        onOpenChange(false)
    }

    const handleCustomSet = () => {
        if (date) {
            const [hours, minutes] = time.split(':').map(Number)
            const reminderDate = new Date(date)
            reminderDate.setHours(hours, minutes, 0, 0)
            onSetReminder(reminderDate)
            onOpenChange(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-gray-900 border-gray-800 text-white">
                <DialogHeader>
                    <DialogTitle>Set a Reminder</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-1 gap-2">
                        <Button variant="outline" className="justify-start text-left font-normal border-gray-700 hover:bg-gray-800 hover:text-white" onClick={() => handleQuickSelect('later_today')}>
                            <Clock className="mr-2 h-4 w-4" />
                            Later Today (3 hours)
                        </Button>
                        <Button variant="outline" className="justify-start text-left font-normal border-gray-700 hover:bg-gray-800 hover:text-white" onClick={() => handleQuickSelect('tomorrow')}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            Tomorrow (9:00 AM)
                        </Button>
                        <Button variant="outline" className="justify-start text-left font-normal border-gray-700 hover:bg-gray-800 hover:text-white" onClick={() => handleQuickSelect('next_week')}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            Next Week (Monday 9:00 AM)
                        </Button>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-gray-700" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-gray-900 px-2 text-gray-400">Or custom date</span>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label>Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full justify-start text-left font-normal border-gray-700 hover:bg-gray-800 hover:text-white",
                                        !date && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-gray-900 border-gray-800">
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={setDate}
                                    initialFocus
                                    className="bg-gray-900 text-white"
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    <div className="grid gap-2">
                        <Label>Time</Label>
                        <Select value={time} onValueChange={setTime}>
                            <SelectTrigger className="border-gray-700 bg-gray-900 text-white">
                                <SelectValue placeholder="Select time" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-900 border-gray-800 text-white max-h-60">
                                {Array.from({ length: 24 * 2 }).map((_, i) => {
                                    const hour = Math.floor(i / 2)
                                    const minute = i % 2 === 0 ? '00' : '30'
                                    const timeString = `${hour.toString().padStart(2, '0')}:${minute}`
                                    return (
                                        <SelectItem key={timeString} value={timeString}>
                                            {timeString}
                                        </SelectItem>
                                    )
                                })}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleCustomSet} className="bg-indigo-600 hover:bg-indigo-700 text-white">Set Reminder</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
