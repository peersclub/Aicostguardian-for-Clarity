export const TAILWIND_COLORS = [
    'red',
    'orange',
    'amber',
    'yellow',
    'lime',
    'green',
    'emerald',
    'teal',
    'cyan',
    'sky',
    'blue',
    'indigo',
    'violet',
    'purple',
    'fuchsia',
    'pink',
    'rose',
] as const

type ColorName = typeof TAILWIND_COLORS[number]

/**
 * Generates a deterministic color based on a string input (e.g., user ID).
 * Returns a Tailwind color name.
 */
export function getDeterministicColor(id: string): ColorName {
    let hash = 0
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash)
    }

    const index = Math.abs(hash) % TAILWIND_COLORS.length
    return TAILWIND_COLORS[index]
}

/**
 * Returns the CSS class for a text color based on the deterministic color.
 * e.g., 'text-blue-500'
 */
export function getTextColorClass(id: string, shade: number = 500): string {
    const color = getDeterministicColor(id)
    return `text-${color}-${shade}`
}

/**
 * Returns the CSS class for a background color based on the deterministic color.
 * e.g., 'bg-blue-500'
 */
export function getBgColorClass(id: string, shade: number = 500): string {
    const color = getDeterministicColor(id)
    return `bg-${color}-${shade}`
}

/**
 * Returns the CSS class for a border color based on the deterministic color.
 * e.g., 'border-blue-500'
 */
export function getBorderColorClass(id: string, shade: number = 500): string {
    const color = getDeterministicColor(id)
    return `border-${color}-${shade}`
}

/**
 * Returns a complete set of classes for a user badge/avatar style
 */
export function getUserColorStyles(id: string) {
    const color = getDeterministicColor(id)
    return {
        text: `text-${color}-600 dark:text-${color}-400`,
        bg: `bg-${color}-100 dark:bg-${color}-900/50`,
        border: `border-${color}-200 dark:border-${color}-800`,
        ring: `ring-${color}-500/30`,
        name: color // specific color name for usage in inline styles if needed
    }
}
