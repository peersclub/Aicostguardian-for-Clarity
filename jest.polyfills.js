// jest.polyfills.js - Polyfills for Node.js test environment
// Add ReadableStream and other Web APIs not available in Node.js

const { TextEncoder, TextDecoder } = require('util');

// Polyfill ReadableStream for streaming tests
/* eslint-disable @typescript-eslint/no-var-requires */
try {
    const { ReadableStream } = require('web-streams-polyfill');
    globalThis.ReadableStream = ReadableStream;
} catch (e) {
    // If main import fails, try dist/ponyfill or just ignore if running in environment where it exists
    try {
        const { ReadableStream } = require('web-streams-polyfill/dist/ponyfill');
        globalThis.ReadableStream = ReadableStream;
    } catch (e2) {
        console.warn('Failed to load ReadableStream polyfill');
    }
}

// Polyfill TextEncoder/TextDecoder
if (typeof globalThis.TextEncoder === 'undefined') {
    globalThis.TextEncoder = TextEncoder;
}
if (typeof globalThis.TextDecoder === 'undefined') {
    globalThis.TextDecoder = TextDecoder;
}

// Export for jest setup
module.exports = {};
