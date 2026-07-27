'use client'

import React from 'react'
import { Type } from 'lucide-react'
import { cn } from '@/lib/utils'

// interface ShowcaseProps {
//   darkMode: boolean
// }

// Main Typography Showcase
export function TypographyShowcase() {
  return (
    <div className="space-y-16">
      <FontFamilyShowcase />
      <HeadingScalesShowcase />
      <FontWeightsShowcase />
      <LineHeightsShowcase />
      <TextStylesShowcase />
      <SpecialTextShowcase />
    </div>
  )
}

// Font Family
function FontFamilyShowcase() {
  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Font Family
        </h3>
        <p className="text-sm text-muted-foreground">
          Primary typeface used throughout the application
        </p>
      </div>

      <div className="p-8 rounded-lg border bg-card text-card-foreground shadow-sm">
        <div>
          <div className="text-sm font-medium mb-2 text-muted-foreground">
            Primary Font: <code className="bg-primary/10 text-primary px-2 py-1 rounded text-xs">Inter</code>
          </div>
          <p className="text-4xl font-medium text-foreground">
            The quick brown fox jumps over the lazy dog
          </p>
          <p className="text-xl mt-4 text-muted-foreground">
            ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />
            abcdefghijklmnopqrstuvwxyz<br />
            0123456789 !@#$%^&*()
          </p>
        </div>

        <div className="pt-6 border-t mt-6">
          <p className="text-sm text-muted-foreground">
            <strong>Font Stack:</strong> Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif
          </p>
          <p className="text-sm mt-2 text-muted-foreground">
            <strong>Features:</strong> rlig (contextual ligatures), calt (contextual alternates), -webkit-font-smoothing: antialiased
          </p>
        </div>
      </div>
    </section>
  )
}

// Heading Scales
function HeadingScalesShowcase() {
  const headings = [
    { tag: 'h1', class: 'text-5xl', size: '48px / 3rem', weight: '600', usage: 'Page titles, hero headings' },
    { tag: 'h2', class: 'text-4xl', size: '36px / 2.25rem', weight: '600', usage: 'Section titles' },
    { tag: 'h3', class: 'text-3xl', size: '30px / 1.875rem', weight: '600', usage: 'Subsection titles' },
    { tag: 'h4', class: 'text-2xl', size: '24px / 1.5rem', weight: '600', usage: 'Card titles, small sections' },
    { tag: 'h5', class: 'text-xl', size: '20px / 1.25rem', weight: '600', usage: 'List titles, small headings' },
    { tag: 'h6', class: 'text-lg', size: '18px / 1.125rem', weight: '600', usage: 'Smallest headings' },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Heading Scales
        </h3>
        <p className="text-sm text-muted-foreground">
          Hierarchical heading sizes with -0.02em letter spacing
        </p>
      </div>

      <div className="space-y-6">
        {headings.map((heading) => (
          <div
            key={heading.tag}
            className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm"
          >
            <div className="flex items-baseline gap-4 mb-4">
              <code className="text-xs px-2 py-1 rounded font-mono bg-muted text-muted-foreground">
                {heading.tag}
              </code>
              <span className="text-xs text-muted-foreground">
                {heading.size} • weight: {heading.weight}
              </span>
            </div>
            <div
              className={cn(
                heading.class,
                "font-semibold mb-2 text-foreground"
              )}
              style={{ letterSpacing: '-0.02em' }}
            >
              The quick brown fox jumps
            </div>
            <div className="text-sm text-muted-foreground">
              {heading.usage}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// Font Weights
function FontWeightsShowcase() {
  const weights = [
    { name: 'Thin', class: 'font-thin', value: '100' },
    { name: 'Extra Light', class: 'font-extralight', value: '200' },
    { name: 'Light', class: 'font-light', value: '300' },
    { name: 'Regular', class: 'font-normal', value: '400' },
    { name: 'Medium', class: 'font-medium', value: '500' },
    { name: 'Semibold', class: 'font-semibold', value: '600' },
    { name: 'Bold', class: 'font-bold', value: '700' },
    { name: 'Extra Bold', class: 'font-extrabold', value: '800' },
    { name: 'Black', class: 'font-black', value: '900' },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Font Weights
        </h3>
        <p className="text-sm text-muted-foreground">
          Available font weights from Inter variable font (100-900)
        </p>
      </div>

      <div className="p-8 rounded-lg border bg-card text-card-foreground shadow-sm space-y-4">
        {weights.map((weight) => (
          <div key={weight.value} className="flex items-center gap-6">
            <code className="text-xs px-2 py-1 rounded font-mono w-24 text-center bg-muted text-muted-foreground">
              {weight.value}
            </code>
            <div
              className={cn(
                "text-2xl flex-1 text-foreground",
                weight.class
              )}
            >
              {weight.name} - The quick brown fox jumps over the lazy dog
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// Line Heights
function LineHeightsShowcase() {
  const lineHeights = [
    { name: 'None', class: 'leading-none', value: '1', usage: 'Tight headings, logos' },
    { name: 'Tight', class: 'leading-tight', value: '1.25', usage: 'Headings, compact text' },
    { name: 'Snug', class: 'leading-snug', value: '1.375', usage: 'Subheadings' },
    { name: 'Normal', class: 'leading-normal', value: '1.5', usage: 'Body text (default)' },
    { name: 'Relaxed', class: 'leading-relaxed', value: '1.625', usage: 'Comfortable reading' },
    { name: 'Loose', class: 'leading-loose', value: '2', usage: 'Spacious paragraphs' },
  ]

  const sampleText = "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump! Sphinx of black quartz, judge my vow."

  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Line Heights
        </h3>
        <p className="text-sm text-muted-foreground">
          Different line heights for various text contexts
        </p>
      </div>

      <div className="space-y-6">
        {lineHeights.map((lh) => (
          <div
            key={lh.name}
            className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm"
          >
            <div className="flex items-center gap-4 mb-3">
              <code className="text-xs px-2 py-1 rounded font-mono bg-muted text-muted-foreground">
                {lh.class}
              </code>
              <span className="text-xs text-muted-foreground">
                {lh.value} • {lh.usage}
              </span>
            </div>
            <p className={cn(
              lh.class,
              "text-foreground"
            )}>
              {sampleText}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

// Text Styles
function TextStylesShowcase() {
  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Text Styles
        </h3>
        <p className="text-sm text-muted-foreground">
          Common text style patterns and utilities
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Display Text */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            Display
          </code>
          <div className="text-6xl font-bold tracking-tight text-foreground">
            Display
          </div>
          <p className="text-sm mt-2 text-muted-foreground">
            text-6xl font-bold tracking-tight
          </p>
        </div>

        {/* Body Large */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            Body Large
          </code>
          <p className="text-lg leading-relaxed text-foreground">
            This is body large text used for introductions and important paragraphs.
          </p>
          <p className="text-sm mt-2 text-muted-foreground">
            text-lg leading-relaxed
          </p>
        </div>

        {/* Body Regular */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            Body Regular
          </code>
          <p className="text-base text-foreground">
            This is regular body text used for most content. It's the default size for paragraphs.
          </p>
          <p className="text-sm mt-2 text-muted-foreground">
            text-base (16px)
          </p>
        </div>

        {/* Body Small */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            Body Small
          </code>
          <p className="text-sm text-muted-foreground">
            This is small body text used for secondary information and metadata.
          </p>
          <p className="text-xs mt-2 text-muted-foreground">
            text-sm (14px)
          </p>
        </div>

        {/* Caption */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            Caption
          </code>
          <p className="text-xs text-muted-foreground">
            This is caption text used for image captions, footnotes, and labels.
          </p>
          <p className="text-xs mt-2 text-muted-foreground">
            text-xs (12px)
          </p>
        </div>

        {/* Code */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            Code
          </code>
          <code className="text-sm font-mono text-green-600 dark:text-green-400">
            const greeting = "Hello World";
          </code>
          <p className="text-xs mt-2 text-muted-foreground">
            font-mono text-sm
          </p>
        </div>
      </div>
    </section>
  )
}

// Special Text
function SpecialTextShowcase() {
  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Special Text Treatments
        </h3>
        <p className="text-sm text-muted-foreground">
          Advanced typography patterns and effects
        </p>
      </div>

      <div className="space-y-6">
        {/* Gradient Text */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            .text-gradient
          </code>
          <div className="text-gradient text-5xl font-bold">
            Premium Features
          </div>
        </div>

        {/* Truncation */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            truncate
          </code>
          <p className="truncate text-lg text-foreground">
            This is a very long line of text that will be truncated with an ellipsis when it exceeds the container width
          </p>
        </div>

        {/* Line Clamp */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            line-clamp-3
          </code>
          <p className="line-clamp-3 text-foreground">
            This paragraph demonstrates line clamping where text is truncated after a specific number of lines.
            This is useful for preview text in cards and list items. The text will be cut off with an ellipsis
            after three lines, no matter how long the content is. This helps maintain consistent card heights
            and prevents layout issues with varying content lengths.
          </p>
        </div>

        {/* Uppercase */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            uppercase tracking-wider
          </code>
          <p className="uppercase tracking-wider text-sm font-semibold text-muted-foreground">
            Section Label
          </p>
        </div>

        {/* Monospace Numbers */}
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm">
          <code className="text-xs px-2 py-1 rounded font-mono mb-4 inline-block bg-muted text-muted-foreground">
            tabular-nums
          </code>
          <div className="space-y-2">
            <div className="text-3xl font-bold tabular-nums text-foreground">
              $1,234,567.89
            </div>
            <div className="text-3xl font-bold tabular-nums text-foreground">
              $9,876,543.21
            </div>
          </div>
          <p className="text-xs mt-2 text-muted-foreground">
            Aligned numbers for tables and data
          </p>
        </div>
      </div>
    </section>
  )
}
