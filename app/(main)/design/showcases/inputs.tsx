import React, { useState } from 'react'
import {
  Mail,
  Lock,
  Search,
  User,
  Calendar,
  Phone,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Upload,
  FileText
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function InputsShowcase() {
  return (
    <div className="space-y-16">
      <TextInputsShowcase />
      <InputSizesShowcase />
      <InputStatesShowcase />
      <InputTypesShowcase />
      <TextareaShowcase />
      <InputGroupsShowcase />
      <FileUploadShowcase />
      <ValidationShowcase />
    </div>
  )
}

function TextInputsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Text Inputs</h3>
      <p className="text-sm mb-6 text-muted-foreground">Basic text input variations</p>

      <div className="space-y-6 max-w-md">
        <div className="space-y-2">
          <Input placeholder="Default input" />
        </div>

        <div className="space-y-2">
          <Label>Email Address</Label>
          <Input type="email" placeholder="you@example.com" />
        </div>

        <div className="space-y-2 relative">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="email" placeholder="Email with icon" className="pl-10" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Username</Label>
          <Input placeholder="johndoe" />
          <p className="text-xs text-muted-foreground">
            Choose a unique username for your account
          </p>
        </div>
      </div>
    </div>
  )
}

function InputSizesShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Input Sizes</h3>
      <p className="text-sm mb-6 text-muted-foreground">Different sizes for various contexts</p>

      <div className="space-y-4 max-w-md">
        <Input placeholder="Small input" className="h-8 text-xs" />
        <Input placeholder="Medium input (default)" />
        <Input placeholder="Large input" className="h-12 text-lg" />
      </div>
    </div>
  )
}

function InputStatesShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Input States</h3>
      <p className="text-sm mb-6 text-muted-foreground">Different states for user feedback</p>

      <div className="space-y-6 max-w-md">
        <div className="space-y-2">
          <Label>Default State</Label>
          <Input placeholder="Normal input" />
        </div>

        <div className="space-y-2">
          <Label>Disabled State</Label>
          <Input placeholder="Disabled input" disabled />
        </div>

        <div className="space-y-2">
          <Label>Error State</Label>
          <div className="relative">
            <Input placeholder="Invalid input" className="border-destructive focus-visible:ring-destructive pr-10" />
            <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-destructive" />
          </div>
          <p className="text-xs text-destructive">This field is required</p>
        </div>

        <div className="space-y-2">
          <Label>Success State</Label>
          <div className="relative">
            <Input placeholder="Valid input" defaultValue="john@example.com" readOnly className="border-green-500 focus-visible:ring-green-500 pr-10" />
            <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
          </div>
          <p className="text-xs text-green-500">Email verified successfully</p>
        </div>
      </div>
    </div>
  )
}

function InputTypesShowcase() {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Input Types</h3>
      <p className="text-sm mb-6 text-muted-foreground">Different HTML5 input types</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
        <div className="space-y-2">
          <Label>Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="email" placeholder="email@example.com" className="pl-10" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="pl-10 pr-10"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4 text-muted-foreground" />
              ) : (
                <Eye className="w-4 h-4 text-muted-foreground" />
              )}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="search" placeholder="Search..." className="pl-10" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Number</Label>
          <Input type="number" placeholder="0" />
        </div>

        <div className="space-y-2">
          <Label>Phone</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="tel" placeholder="+1 (555) 000-0000" className="pl-10" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Date</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="date" className="pl-10" />
          </div>
        </div>
      </div>
    </div>
  )
}

function TextareaShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Textarea</h3>
      <p className="text-sm mb-6 text-muted-foreground">Multi-line text inputs</p>

      <div className="space-y-6 max-w-2xl">
        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea placeholder="Enter your description here..." rows={4} />
        </div>

        <div className="space-y-2">
          <Label>Comments</Label>
          <Textarea placeholder="Add your comments..." rows={6} />
          <p className="text-xs text-right text-muted-foreground">
            0 / 500 characters
          </p>
        </div>
      </div>
    </div>
  )
}

function InputGroupsShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Input Groups</h3>
      <p className="text-sm mb-6 text-muted-foreground">Inputs with prefixes and suffixes</p>

      <div className="space-y-6 max-w-md">
        <div className="space-y-2">
          <Label>Website URL</Label>
          <div className="flex">
            <span className="flex items-center px-4 rounded-l-md border border-r-0 bg-muted text-muted-foreground text-sm font-medium">
              https://
            </span>
            <Input className="rounded-l-none" placeholder="example.com" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Email Address</Label>
          <div className="flex">
            <Input className="rounded-r-none" placeholder="username" />
            <span className="flex items-center px-4 rounded-r-md border border-l-0 bg-muted text-muted-foreground text-sm font-medium">
              @example.com
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Amount</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="number" placeholder="0.00" className="pl-10" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Newsletter</Label>
          <div className="flex gap-2">
            <Input type="email" placeholder="Enter your email" />
            <Button>Subscribe</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function FileUploadShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">File Upload</h3>
      <p className="text-sm mb-6 text-muted-foreground">File input variations</p>

      <div className="space-y-6 max-w-md">
        <div className="space-y-2">
          <Label>Upload File</Label>
          <Input type="file" className="cursor-pointer file:text-primary" />
        </div>

        <div className="space-y-2">
          <Label>Upload Document</Label>
          <div className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-muted/50 hover:border-primary transition-colors">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="font-medium mb-1 text-foreground">Click to upload or drag and drop</p>
            <p className="text-sm text-muted-foreground">PDF, DOC, DOCX up to 10MB</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ValidationShowcase() {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-foreground">Input Validation</h3>
      <p className="text-sm mb-6 text-muted-foreground">Inputs with validation feedback</p>

      <div className="space-y-6 max-w-md">
        <div className="space-y-2">
          <Label>Full Name <span className="text-destructive">*</span></Label>
          <Input placeholder="Enter your full name" className="border-destructive focus-visible:ring-destructive" />
          <p className="text-xs text-destructive flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> This field is required
          </p>
        </div>

        <div className="space-y-2">
          <Label>Password</Label>
          <Input type="password" placeholder="Create a strong password" />
          <div className="flex gap-1 mt-2">
            <div className="h-1 flex-1 rounded bg-green-500"></div>
            <div className="h-1 flex-1 rounded bg-green-500"></div>
            <div className="h-1 flex-1 rounded bg-yellow-500"></div>
            <div className="h-1 flex-1 rounded bg-muted"></div>
          </div>
          <p className="text-xs text-yellow-500">Medium strength - add special characters</p>
        </div>
      </div>
    </div>
  )
}
