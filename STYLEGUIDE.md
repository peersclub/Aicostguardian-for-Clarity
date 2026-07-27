# AI Cost Guardian Style Guide

This document outlines the basic style guide for the AI Cost Guardian application.

## Colors

The application uses a color palette based on Tailwind CSS. The main colors are:

- **Primary:** `#6d28d9` (violet-600)
- **Secondary:** `#4f46e5` (indigo-600)
- **Accent:** `#ec4899` (pink-500)
- **Destructive:** `#ef4444` (red-500)
- **Background:** `#111827` (gray-900)
- **Foreground:** `#f9fafb` (gray-50)

## Typography

- **Font:** The primary font used in the application is **Inter**.
- **Headings:** Headings are set in a bold weight. The sizes are:
  - `h1`: `text-4xl`
  - `h2`: `text-3xl`
  - `h3`: `text-2xl`
  - `h4`: `text-xl`
- **Body:** The body text is set in a normal weight. The default size is `text-base`.

## Components

The application uses a set of reusable UI components located in the `components/ui` directory. When building new UI, please use these components whenever possible to ensure consistency.

### Button

The `Button` component has the following variants:

- `default`: The default button style.
- `destructive`: For actions that have a destructive consequence (e.g., deleting).
- `outline`: A button with an outline.
- `secondary`: A secondary button style.
- `ghost`: A button with no background or border.
- `link`: A button that looks like a link.

### Card

The `Card` component is used to display content in a container. It has the following variants:

- `default`: The default card style.
- `premium`: A card with a more prominent style, including a glass, gradient, or dark variant.
