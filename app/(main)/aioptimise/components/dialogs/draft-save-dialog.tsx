'use client'

import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { FileText, Trash2, Clock } from 'lucide-react'

interface DraftSaveDialogProps {
  isOpen: boolean
  onClose: () => void
  onSaveDraft: () => void
  onClearDraft: () => void
  draftContent: string
}

export function DraftSaveDialog({
  isOpen,
  onClose,
  onSaveDraft,
  onClearDraft,
  draftContent
}: DraftSaveDialogProps) {
  const handleSaveAndContinue = () => {
    onSaveDraft()
    onClose()
  }

  const handleClearAndContinue = () => {
    onClearDraft()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Save your draft?</DialogTitle>
          <DialogDescription className="text-gray-400">
            You have unsent text in this conversation. Would you like to save it as a draft?
          </DialogDescription>
        </DialogHeader>

        <div className="bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700 p-3 mb-4">
          <div className="flex items-start gap-2">
            <FileText className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-gray-300 italic line-clamp-3">
              "{(draftContent?.length ?? 0) > 100 ? `${draftContent?.substring(0, 100)}...` : draftContent}"
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleSaveAndContinue}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
          >
            <FileText className="w-4 h-4 mr-2" />
            Save Draft
          </Button>

          <Button
            onClick={handleClearAndContinue}
            variant="secondary"
            className="flex-1 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600 text-gray-300 hover:text-white"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>

        <div className="text-xs text-gray-500 text-center mt-2">
          <Clock className="w-3 h-3 inline mr-1" />
          Drafts are auto-saved every 3 seconds while typing
        </div>
      </DialogContent>
    </Dialog>
  )
}