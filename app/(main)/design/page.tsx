"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import {
  CheckCircle2,
  Palette,
  Type,
  Sparkles,
  MousePointer,
  Tag,
  FormInput,
  LayoutGrid,
  ChevronDown,
  Navigation as NavIcon,
  Layers,
  MessageSquare,
  Table as TableIcon,
  Package,
  Zap
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"

// Import showcases
import { ButtonsShowcase } from "./showcases/buttons"
import { BadgesShowcase } from "./showcases/badges"
import { InputsShowcase } from "./showcases/inputs"
import { CardsShowcase } from "./showcases/cards"
import { DropdownsShowcase } from "./showcases/dropdowns"
import { FeedbackShowcase } from "./showcases/feedback"
import { FormsShowcase } from "./showcases/forms"
import { NavigationShowcase } from "./showcases/navigation"
import { OverlaysShowcase } from "./showcases/overlays"
import { DataDisplayShowcase } from "./showcases/data-display"
import { ProductShowcase } from "./showcases/product"
import { ColorsShowcase } from "./showcases/colors"
import { TypographyShowcase } from "./showcases/typography"
import { IconsShowcase } from "./showcases/icons"
import { AnimationsShowcase } from "./showcases/animations"

const sections = [
  { id: "status", label: "Status Overview", icon: CheckCircle2 },
  { id: "colors", label: "Colors", icon: Palette, status: "centralized" },
  { id: "typography", label: "Typography", icon: Type, status: "centralized" },
  { id: "icons", label: "Icons", icon: Sparkles, status: "centralized" },
  { id: "buttons", label: "Buttons", icon: MousePointer, status: "centralized" },
  { id: "badges", label: "Badges", icon: Tag, status: "centralized" },
  { id: "inputs", label: "Inputs", icon: FormInput, status: "centralized" },
  { id: "forms", label: "Forms", icon: FormInput, status: "centralized" },
  { id: "cards", label: "Cards", icon: LayoutGrid, status: "centralized" },
  { id: "dropdowns", label: "Dropdowns", icon: ChevronDown, status: "centralized" },
  { id: "navigation", label: "Navigation", icon: NavIcon, status: "centralized" },
  { id: "overlays", label: "Overlays", icon: Layers, status: "centralized" },
  { id: "feedback", label: "Feedback", icon: MessageSquare, status: "centralized" },
  { id: "data-display", label: "Data Display", icon: TableIcon, status: "centralized" },
  { id: "product", label: "Product", icon: Package, status: "custom" },
  { id: "animations", label: "Animations", icon: Zap, status: "centralized" },
]

export default function DesignPage() {
  const [activeSection, setActiveSection] = React.useState("status")
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Force dark mode for design system showcase
  const darkMode = true

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll("section[id]")
      let current = "status"

      sections.forEach((section) => {
        const sectionTop = section.getBoundingClientRect().top
        if (sectionTop <= 100) {
          current = section.getAttribute("id") || "status"
        }
      })

      setActiveSection(current)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      const offset = 80
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - offset

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      })
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-950">
      {/* Left Sidebar Navigation */}
      <aside className="hidden lg:block w-64 border-r border-gray-800 bg-gray-900/50 sticky top-0 h-screen">
        <ScrollArea className="h-full py-6 px-4">
          <div className="space-y-1">
            <h3 className="mb-4 text-sm font-semibold text-gray-400 px-2">DESIGN SYSTEM</h3>
            {sections.map((section) => {
              const Icon = section.icon
              return (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeSection === section.id
                    ? "bg-indigo-600 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="flex-1 text-left">{section.label}</span>
                  {section.status === "centralized" && (
                    <Badge variant="outline" className="text-xs bg-green-500/10 text-green-400 border-green-500/30">
                      ✓
                    </Badge>
                  )}
                  {section.status === "custom" && (
                    <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30">
                      C
                    </Badge>
                  )}
                </button>
              )
            })}
          </div>
        </ScrollArea>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        <div className="container max-w-5xl py-10 space-y-16">
          {/* Status Overview */}
          <section id="status">
            <div className="space-y-6">
              <div>
                <h1 className="text-4xl font-bold tracking-tight text-white">Design System</h1>
                <p className="text-xl text-gray-400 mt-2">
                  Centralized component library with semantic tokens
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-6 rounded-lg border border-green-500/30 bg-gradient-to-br from-green-950/50 to-emerald-950/50">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                    <h3 className="font-semibold text-green-100">Centralized</h3>
                  </div>
                  <div className="text-3xl font-bold text-green-400 mb-1">85%</div>
                  <p className="text-sm text-green-300/80">Using semantic tokens</p>
                </div>

                <div className="p-6 rounded-lg border border-blue-500/30 bg-gradient-to-br from-blue-950/50 to-indigo-950/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Palette className="w-5 h-5 text-blue-400" />
                    <h3 className="font-semibold text-blue-100">Custom</h3>
                  </div>
                  <div className="text-3xl font-bold text-blue-400 mb-1">10%</div>
                  <p className="text-sm text-blue-300/80">Product-specific</p>
                </div>

                <div className="p-6 rounded-lg border border-purple-500/30 bg-gradient-to-br from-purple-950/50 to-pink-950/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-purple-400" />
                    <h3 className="font-semibold text-purple-100">Dark Mode</h3>
                  </div>
                  <div className="text-3xl font-bold text-purple-400 mb-1">100%</div>
                  <p className="text-sm text-purple-300/80">Automatic support</p>
                </div>
              </div>
            </div>
          </section>

          <Separator />

          <section id="colors"><ColorsShowcase darkMode={darkMode} /></section>
          <Separator />

          <section id="typography"><TypographyShowcase /></section>
          <Separator />

          <section id="icons"><IconsShowcase darkMode={darkMode} /></section>
          <Separator />

          <section id="buttons"><ButtonsShowcase /></section>
          <Separator />

          <section id="badges"><BadgesShowcase /></section>
          <Separator />

          <section id="inputs"><InputsShowcase /></section>
          <Separator />

          <section id="forms"><FormsShowcase darkMode={darkMode} /></section>
          <Separator />

          <section id="cards"><CardsShowcase /></section>
          <Separator />

          <section id="dropdowns"><DropdownsShowcase darkMode={darkMode} /></section>
          <Separator />

          <section id="navigation"><NavigationShowcase darkMode={darkMode} /></section>
          <Separator />

          <section id="overlays"><OverlaysShowcase darkMode={darkMode} /></section>
          <Separator />

          <section id="feedback"><FeedbackShowcase darkMode={darkMode} /></section>
          <Separator />

          <section id="data-display"><DataDisplayShowcase darkMode={darkMode} /></section>
          <Separator />

          <section id="product"><ProductShowcase /></section>
          <Separator />

          <section id="animations"><AnimationsShowcase darkMode={darkMode} /></section>
        </div>
      </main>
    </div>
  )
}
