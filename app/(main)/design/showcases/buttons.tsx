import React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Plus,
  Trash,
  Edit,
  Download,
  Upload,
  Save,
  Send,
  Search,
  Heart,
  Star,
  Share,
  Copy,
  Check,
  X,
  ChevronRight,
  Loader2,
  ArrowRight,
  ExternalLink
} from 'lucide-react'

export function ButtonsShowcase() {
  return (
    <div className="space-y-16">
      <ButtonVariantsShowcase />
      <ButtonSizesShowcase />
      <ButtonStatesShowcase />
      <IconButtonsShowcase />
      <ButtonGroupsShowcase />
      <ActionButtonsShowcase />
      <LoadingButtonsShowcase />
      <SocialButtonsShowcase />
    </div>
  )
}

function ButtonVariantsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">
        Button Variants
      </h3>
      <p className="text-sm mb-6 text-muted-foreground">
        Different button styles for various use cases
      </p>

      <div className="flex flex-wrap gap-4">
        <Button variant="default">Primary Button</Button>
        <Button variant="secondary">Secondary Button</Button>
        <Button variant="outline">Outline Button</Button>
        <Button variant="ghost">Ghost Button</Button>
        <Button variant="link">Link Button</Button>
        <Button variant="destructive">Danger Button</Button>
        <Button className="bg-green-600 hover:bg-green-700 text-white">Success Button</Button>
      </div>
    </div>
  )
}

function ButtonSizesShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">
        Button Sizes
      </h3>
      <p className="text-sm mb-6 text-muted-foreground">
        Different sizes for various contexts
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <Button size="sm" className="h-7 text-xs px-2">Extra Small</Button>
        <Button size="sm">Small</Button>
        <Button size="default">Medium</Button>
        <Button size="lg">Large</Button>
        <Button size="lg" className="h-14 text-xl px-8">Extra Large</Button>
      </div>
    </div>
  )
}

function ButtonStatesShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">
        Button States
      </h3>
      <p className="text-sm mb-6 text-muted-foreground">
        Different states and interactions
      </p>

      <div className="flex flex-wrap gap-4">
        <Button>Default</Button>
        <Button className="bg-primary/90">Hover State</Button>
        <Button className="bg-primary/80">Active State</Button>
        <Button disabled>Disabled</Button>
        <Button disabled>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Loading...
        </Button>
      </div>
    </div>
  )
}

function IconButtonsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">
        Icon Buttons
      </h3>
      <p className="text-sm mb-6 text-muted-foreground">
        Buttons with icons only or combined with text
      </p>

      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Icon Only</h4>
          <div className="flex flex-wrap gap-3">
            <Button size="icon"><Plus className="w-4 h-4" /></Button>
            <Button size="icon" variant="secondary"><Edit className="w-4 h-4" /></Button>
            <Button size="icon" variant="destructive"><Trash className="w-4 h-4" /></Button>
            <Button size="icon" className="bg-green-600 hover:bg-green-700 text-white"><Check className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost"><Heart className="w-4 h-4" /></Button>
            <Button size="icon" variant="outline"><Star className="w-4 h-4" /></Button>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Icon + Text</h4>
          <div className="flex flex-wrap gap-3">
            <Button><Plus className="w-4 h-4 mr-2" />Create New</Button>
            <Button variant="outline"><Download className="w-4 h-4 mr-2" />Download</Button>
            <Button variant="secondary"><Upload className="w-4 h-4 mr-2" />Upload</Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white"><Save className="w-4 h-4 mr-2" />Save Changes</Button>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Text + Icon (Right)</h4>
          <div className="flex flex-wrap gap-3">
            <Button>Continue<ChevronRight className="w-4 h-4 ml-2" /></Button>
            <Button variant="outline">Learn More<ArrowRight className="w-4 h-4 ml-2" /></Button>
            <Button variant="ghost">Open Link<ExternalLink className="w-4 h-4 ml-2" /></Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ButtonGroupsShowcase() {
  const [selected, setSelected] = React.useState('center')

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">
        Button Groups
      </h3>
      <p className="text-sm mb-6 text-muted-foreground">
        Grouped buttons for related actions
      </p>

      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Horizontal Group</h4>
          <div className="inline-flex rounded-lg overflow-hidden border border-input">
            <Button
              variant={selected === 'left' ? 'default' : 'ghost'}
              className="rounded-none border-r border-input last:border-r-0"
              onClick={() => setSelected('left')}
            >
              Left
            </Button>
            <Button
              variant={selected === 'center' ? 'default' : 'ghost'}
              className="rounded-none border-r border-input last:border-r-0"
              onClick={() => setSelected('center')}
            >
              Center
            </Button>
            <Button
              variant={selected === 'right' ? 'default' : 'ghost'}
              className="rounded-none"
              onClick={() => setSelected('right')}
            >
              Right
            </Button>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">Action Group</h4>
          <div className="inline-flex">
            <Button className="rounded-r-none border-r border-primary-foreground/20">
              <Save className="w-4 h-4 mr-2" />Save
            </Button>
            <Button className="rounded-l-none px-3">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ActionButtonsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">
        Action Buttons
      </h3>
      <p className="text-sm mb-6 text-muted-foreground">
        Common action button patterns
      </p>

      <div className="flex flex-wrap gap-4">
        <Button>
          <Send className="w-4 h-4 mr-2" />Send Message
        </Button>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          <Search className="w-4 h-4 mr-2" />Search
        </Button>
        <Button className="bg-green-600 hover:bg-green-700 text-white">
          <Check className="w-4 h-4 mr-2" />Approve
        </Button>
        <Button variant="destructive">
          <X className="w-4 h-4 mr-2" />Reject
        </Button>
        <Button variant="secondary">
          <Share className="w-4 h-4 mr-2" />Share
        </Button>
        <Button variant="outline">
          <Copy className="w-4 h-4 mr-2" />Copy
        </Button>
      </div>
    </div>
  )
}

function LoadingButtonsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">
        Loading States
      </h3>
      <p className="text-sm mb-6 text-muted-foreground">
        Buttons with loading indicators
      </p>

      <div className="flex flex-wrap gap-4">
        <Button disabled>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...
        </Button>
        <Button disabled className="bg-blue-600/50 text-white">
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />Uploading...
        </Button>
        <Button disabled className="bg-green-600/50 text-white">
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...
        </Button>
        <Button disabled size="icon">
          <Loader2 className="w-4 h-4 animate-spin" />
        </Button>
      </div>
    </div>
  )
}

function SocialButtonsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">
        Social & Auth Buttons
      </h3>
      <p className="text-sm mb-6 text-muted-foreground">
        Buttons for social actions and authentication
      </p>

      <div className="flex flex-wrap gap-4">
        <Button variant="outline" className="bg-white text-gray-900 hover:bg-gray-100 border-gray-300">
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </Button>

        <Button className="bg-[#1877f2] hover:bg-[#166fe5] text-white">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          Continue with Facebook
        </Button>

        <Button className="bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
          </svg>
          Continue with Twitter
        </Button>

        <Button className="bg-gray-900 dark:bg-gray-800 text-white hover:bg-gray-800 dark:hover:bg-gray-700">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
          </svg>
          Continue with GitHub
        </Button>
      </div>
    </div>
  )
}
