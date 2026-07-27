import React, { useState } from 'react'
import {
  Check,
  X,
  AlertCircle,
  Info,
  Star,
  Zap,
  Heart,
  Bell,
  Mail,
  Shield,
  Crown,
  Sparkles
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function BadgesShowcase() {
  return (
    <div className="space-y-16">
      <BadgeVariantsShowcase />
      <BadgeSizesShowcase />
      <BadgeStylesShowcase />
      <BadgesWithIconsShowcase />
      <StatusBadgesShowcase />
      <RemovableBadgesShowcase />
      <BadgeGroupsShowcase />
    </div>
  )
}

function BadgeVariantsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Badge Variants</h3>
      <p className="text-sm mb-6 text-muted-foreground">Different badge colors for various states</p>

      <div className="flex flex-wrap gap-3">
        <Badge>Primary</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600">Success</Badge>
        <Badge className="bg-yellow-500 hover:bg-yellow-600 text-black dark:bg-yellow-600 dark:hover:bg-yellow-500">Warning</Badge>
        <Badge className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600">Info</Badge>
      </div>
    </div>
  )
}

function BadgeSizesShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Badge Sizes</h3>
      <p className="text-sm mb-6 text-muted-foreground">Different sizes using utility classes</p>

      <div className="flex flex-wrap items-center gap-3">
        <Badge className="text-[10px] px-1.5 py-0">XS</Badge>
        <Badge className="text-xs">Small</Badge>
        <Badge className="text-sm px-3 py-1">Medium</Badge>
        <Badge className="text-base px-4 py-1.5">Large</Badge>
      </div>
    </div>
  )
}

function BadgeStylesShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Badge Styles</h3>
      <p className="text-sm mb-6 text-muted-foreground">Solid, outline, and subtle variations</p>

      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Solid</h4>
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600">Blue</Badge>
            <Badge className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600">Green</Badge>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Outline</h4>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">Default</Badge>
            <Badge variant="outline" className="border-blue-500 text-blue-500 dark:text-blue-400">Blue</Badge>
            <Badge variant="outline" className="border-green-500 text-green-500 dark:text-green-400">Green</Badge>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Subtle</h4>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Default</Badge>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Blue</Badge>
            <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Green</Badge>
          </div>
        </div>
      </div>
    </div>
  )
}

function BadgesWithIconsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Badges with Icons</h3>
      <p className="text-sm mb-6 text-muted-foreground">Badges with icon elements</p>

      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Icon + Text</h4>
          <div className="flex flex-wrap gap-2">
            <Badge className="gap-1 bg-green-600 dark:bg-green-700"><Check className="w-3 h-3" /> Verified</Badge>
            <Badge className="gap-1 bg-blue-600 dark:bg-blue-700"><Info className="w-3 h-3" /> Info</Badge>
            <Badge className="gap-1 bg-yellow-500 text-black dark:bg-yellow-600"><AlertCircle className="w-3 h-3" /> Warning</Badge>
            <Badge className="gap-1"><Sparkles className="w-3 h-3" /> Premium</Badge>
            <Badge className="gap-1 bg-gradient-to-r from-yellow-500 to-yellow-600"><Crown className="w-3 h-3" /> VIP</Badge>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatusBadgesShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Status Badges</h3>
      <p className="text-sm mb-6 text-muted-foreground">Badges with status indicators</p>

      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">With Status Dot</h4>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="gap-1.5 pl-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
              Active
            </Badge>
            <Badge variant="outline" className="gap-1.5 pl-2">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
              Pending
            </Badge>
            <Badge variant="outline" className="gap-1.5 pl-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              Inactive
            </Badge>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Live Status (Pulsing)</h4>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="gap-1.5 pl-2 border-green-500/50 text-green-600 dark:text-green-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Online
            </Badge>
          </div>
        </div>
      </div>
    </div>
  )
}

function RemovableBadgesShowcase() {
  const [badges, setBadges] = useState(['React', 'TypeScript', 'Next.js', 'Tailwind'])

  const removeBadge = (badge: string) => {
    setBadges(badges.filter(b => b !== badge))
  }

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Removable Badges</h3>
      <p className="text-sm mb-6 text-muted-foreground">Badges with remove button (tags/chips)</p>

      <div className="flex flex-wrap gap-2">
        {badges.map((badge) => (
          <Badge key={badge} variant="secondary" className="gap-1 pr-1">
            {badge}
            <button
              onClick={() => removeBadge(badge)}
              className="hover:bg-muted-foreground/20 rounded-full p-0.5 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}

        {badges.length === 0 && (
          <p className="text-sm text-muted-foreground">All badges removed! Refresh to reset.</p>
        )}
      </div>
    </div>
  )
}

function BadgeGroupsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Badge Groups</h3>
      <p className="text-sm mb-6 text-muted-foreground">Multiple badges organized together</p>

      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Tag Cloud</h4>
          <div className="flex flex-wrap gap-2">
            {['JavaScript', 'TypeScript', 'React', 'Vue', 'Angular', 'Svelte', 'Next.js', 'Nuxt', 'Node.js', 'Express', 'GraphQL', 'REST API'].map((tech) => (
              <Badge key={tech} variant="secondary" className="cursor-pointer hover:bg-secondary/80">
                {tech}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Notification Counts</h4>
          <div className="flex flex-wrap gap-4">
            <div className="relative inline-flex">
              <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                <Mail className="w-5 h-5" />
              </div>
              <Badge variant="destructive" className="absolute -top-2 -right-2 px-1.5 min-w-[1.25rem] h-5 flex items-center justify-center">
                12
              </Badge>
            </div>

            <div className="relative inline-flex">
              <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                <Bell className="w-5 h-5" />
              </div>
              <Badge className="absolute -top-2 -right-2 px-1.5 min-w-[1.25rem] h-5 flex items-center justify-center bg-purple-600">
                5
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
