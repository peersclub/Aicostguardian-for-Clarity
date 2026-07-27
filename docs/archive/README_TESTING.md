# AI Cost Guardian

[![Tests](https://github.com/YOUR_USERNAME/YOUR_REPO/workflows/Tests/badge.svg)](https://github.com/YOUR_USERNAME/YOUR_REPO/actions)
[![codecov](https://codecov.io/gh/YOUR_USERNAME/YOUR_REPO/branch/main/graph/badge.svg)](https://codecov.io/gh/YOUR_USERNAME/YOUR_REPO)

> Track and optimize your AI API costs across providers

## Testing

This project has comprehensive testing infrastructure:

- **Unit Tests**: 49+ passing tests for utilities, errors, and encryption
- **Component Tests**: React component testing with React Testing Library
- **Integration Tests**: API client and hooks testing with MSW v1.3.2
- **E2E Tests**: Playwright tests for critical user flows

### Quick Start

```bash
# Run all unit/integration tests
npm test

# Run with coverage
npm run test:coverage

# Run E2E tests
npx playwright test

# Run E2E tests in headed mode
npx playwright test --headed
```

### CI/CD

Tests run automatically on every push and pull request:
- Unit & Integration tests on Node 18.x and 20.x
- E2E tests on latest Chrome
- Coverage reports uploaded to Codecov

See [TESTING.md](./TESTING.md) for comprehensive testing documentation.

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

## License

MIT
