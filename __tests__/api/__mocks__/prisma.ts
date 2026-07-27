// Mock Prisma Client for API Route Tests
// This provides type-safe mock implementations of Prisma queries
/// <reference types="jest" />

export const mockPrismaUser = {
    id: 'test-user-1',
    email: 'test@example.com',
    name: 'Test User',
    image: null,
    organizationId: 'test-org-1',
    departmentId: null,
    role: 'USER',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
}

export const mockOrganization = {
    id: 'test-org-1',
    name: 'Test Organization',
    domain: 'example.com',
    subscription: 'PRO',
    spendLimit: 3000,
    createdAt: new Date('2024-01-01'),
    users: [mockPrismaUser],
    apiKeys: [],
}

export const mockApiKey = {
    id: 'test-key-1',
    userId: 'test-user-1',
    provider: 'openai',
    keyValue: 'encrypted-key',
    keyPreview: 'sk-...abc123',
    isActive: true,
    createdAt: new Date('2024-01-01'),
}

export const mockUsageLog = {
    id: 'usage-1',
    userId: 'test-user-1',
    organizationId: 'test-org-1',
    departmentId: null,
    provider: 'openai',
    model: 'gpt-4',
    cost: 0.05,
    totalTokens: 1000,
    timestamp: new Date('2024-01-15'),
}

export const mockBudget = {
    id: 'budget-1',
    organizationId: 'test-org-1',
    departmentId: null,
    amount: 3000,
    period: 'MONTHLY',
    isActive: true,
    createdAt: new Date('2024-01-01'),
}

export const mockDepartment = {
    id: 'dept-1',
    organizationId: 'test-org-1',
    name: 'Engineering',
    slug: 'engineering',
    color: '#3B82F6',
    icon: 'code',
    monthlyBudget: 1500,
    isActive: true,
}

export const mockAlert = {
    id: 'alert-1',
    userId: 'test-user-1',
    type: 'BUDGET_THRESHOLD',
    message: 'Budget threshold exceeded',
    threshold: 80,
    isActive: true,
    createdAt: new Date('2024-01-15'),
}

// Mock Prisma client with all common methods
export const createMockPrisma = () => ({
    user: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
        delete: jest.fn(),
    },
    organization: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
    },
    apiKey: {
        findMany: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
    },
    usageLog: {
        findMany: jest.fn(),
        aggregate: jest.fn(),
        groupBy: jest.fn(),
    },
    budget: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
    },
    department: {
        findMany: jest.fn(),
    },
    alert: {
        findMany: jest.fn(),
    },
    organizationMember: {
        findFirst: jest.fn(),
        create: jest.fn(),
        findMany: jest.fn(),
        delete: jest.fn(),
    },
    aIMessage: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
    },
    aIThread: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
    },
    aIAttachment: {
        createMany: jest.fn(),
        findMany: jest.fn(),
    },
    threadContext: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
    },
    role: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    invitation: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    $queryRaw: jest.fn(),
})

// Helper to create mock Prisma with default data
export const createMockPrismaWithDefaults = () => {
    const mockPrisma = createMockPrisma()

    // Set up default return values
    mockPrisma.user.findUnique.mockResolvedValue({
        ...mockPrismaUser,
        organization: mockOrganization,
        apiKeys: [mockApiKey],
    })

    mockPrisma.organization.findUnique.mockResolvedValue({
        ...mockOrganization,
        users: [mockPrismaUser],
        apiKeys: [mockApiKey],
    })

    mockPrisma.usageLog.findMany.mockResolvedValue([mockUsageLog])
    mockPrisma.budget.findMany.mockResolvedValue([mockBudget])
    mockPrisma.alert.findMany.mockResolvedValue([mockAlert])

    return mockPrisma
}

// Export mock instance
export const mockPrisma = createMockPrismaWithDefaults()
