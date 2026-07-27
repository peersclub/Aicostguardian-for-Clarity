# Testing Quality Gates

This document outlines the quality gates and coverage thresholds enforced in this project.

## Coverage Thresholds

### Global Minimums
All code must meet these minimum coverage requirements:
- **Branches**: 60%
- **Functions**: 60%
- **Lines**: 60%
- **Statements**: 60%

### Critical Files (Higher Standards)

#### `lib/encryption.ts` - Security Critical
- Branches: 90%
- Functions: 95%
- Lines: 95%
- Statements: 95%

#### `lib/errors.ts` - Error Handling
- Branches: 100%
- Functions: 100%
- Lines: 100%
- Statements: 100%

#### `lib/utils.ts` - Core Utilities
- Branches: 90%
- Functions: 90%
- Lines: 90%
- Statements: 90%

#### `lib/api-client.ts` - API Layer
- Branches: 80%
- Functions: 85%
- Lines: 85%
- Statements: 85%

## Quality Gates

### Pre-Commit
- ✅ Tests run for staged files
- ✅ Linting checks pass
- ✅ Code formatting applied
- ❌ Commit blocked if tests fail

### Pull Request
- ✅ All tests must pass
- ✅ Coverage thresholds enforced
- ✅ Coverage report commented on PR
- ✅ No coverage drops allowed
- ❌ Merge blocked if quality gates fail

### CI/CD
- ✅ Matrix testing (Node 18.x, 20.x)
- ✅ E2E tests pass
- ✅ Coverage uploaded to Codecov
- ✅ Test reports generated

## Running Quality Checks Locally

### Check Coverage
```bash
npm run test:coverage
```

### Run Pre-Commit Checks Manually
```bash
npm test -- --bail --findRelatedTests
```

### View Coverage Report
```bash
open coverage/lcov-report/index.html
```

## Bypassing Quality Gates

**❌ NOT RECOMMENDED** - Quality gates protect code quality.

If absolutely necessary:
```bash
# Skip pre-commit hooks (USE SPARINGLY)
git commit --no-verify
```

## Maintaining Quality

### When Adding New Code
1. Write tests first (TDD)
2. Ensure coverage meets thresholds
3. Run `npm run test:coverage` before committing
4. Fix any failing tests

### When Modifying Existing Code
1. Update related tests
2. Ensure coverage doesn't drop
3. Add tests for new edge cases
4. Verify all tests still pass

### When Coverage Drops
1. Identify uncovered code
2. Add missing test cases
3. Consider if code is truly untestable
4. Document any intentional exclusions

## Coverage Exclusions

Code excluded from coverage requirements:
- Type definitions (`*.d.ts`)
- Build artifacts (`.next/`, `dist/`)
- Configuration files
- Test files themselves
- Mock data and fixtures

## Metrics and Monitoring

### Current Coverage (Baseline)
- **Unit Tests**: ~95% for tested files
- **Integration**: ~70%
- **E2E**: 47 tests covering critical flows
- **Overall**: ~60%+ project-wide

### Goals
- **Short-term** (3 months): 70% global coverage
- **Mid-term** (6 months): 80% global coverage
- **Long-term** (12 months): 85%+ global coverage

## Best Practices

✅ **DO**:
- Write tests alongside code
- Test edge cases and error scenarios
- Keep tests simple and focused
- Use descriptive test names
- Mock external dependencies

❌ **DON'T**:
- Skip tests to meet deadlines
- Write tests just for coverage
- Test implementation details
- Leave flaky tests
- Ignore failing tests

## Support

Questions about quality gates? Check:
- [TESTING.md](./TESTING.md) - Testing guide
- Coverage report: `npm run test:coverage`
- CI/CD logs in GitHub Actions

---

**Remember**: Quality gates are here to help, not hinder. They catch bugs early and maintain code quality over time.
