import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const provider = searchParams.get('provider');
    const model = searchParams.get('model');

    // Build where clause
    const where: any = {};
    if (provider) where.provider = provider;
    if (model) where.model = model;

    // Get benchmarks
    const benchmarks = await prisma.co2Benchmark.findMany({
      where,
      orderBy: [
        { provider: 'asc' },
        { model: 'asc' }
      ]
    });

    // Group by provider for easier consumption
    const groupedBenchmarks = benchmarks.reduce((acc: any, benchmark) => {
      if (!acc[benchmark.provider]) {
        acc[benchmark.provider] = [];
      }
      acc[benchmark.provider].push(benchmark);
      return acc;
    }, {});

    return NextResponse.json({
      benchmarks,
      grouped: groupedBenchmarks,
      totalCount: benchmarks.length
    });

  } catch (error) {
    console.error('Error fetching CO2 benchmarks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch benchmarks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    if (!session.user.isSuperAdmin && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate required fields
    const requiredFields = [
      'provider',
      'model',
      'energyPerMToken',
      'carbonIntensity',
      'dataCenter',
      'pueRating',
      'renewablePercent'
    ];

    for (const field of requiredFields) {
      if (!body[field] && body[field] !== 0) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Create or update benchmark
    const benchmark = await prisma.co2Benchmark.upsert({
      where: {
        provider_model_dataCenter: {
          provider: body.provider,
          model: body.model,
          dataCenter: body.dataCenter,
        },
      },
      update: {
        energyPerMToken: body.energyPerMToken,
        carbonIntensity: body.carbonIntensity,
        pueRating: body.pueRating,
        renewablePercent: body.renewablePercent,
        source: body.source || 'admin',
      },
      create: {
        provider: body.provider,
        model: body.model,
        energyPerMToken: body.energyPerMToken,
        carbonIntensity: body.carbonIntensity,
        dataCenter: body.dataCenter,
        pueRating: body.pueRating,
        renewablePercent: body.renewablePercent,
        source: body.source || 'admin',
      },
    });

    return NextResponse.json({
      success: true,
      benchmark
    });

  } catch (error) {
    console.error('Error updating CO2 benchmark:', error);
    return NextResponse.json(
      { error: 'Failed to update benchmark' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    if (!session.user.isSuperAdmin && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Benchmark ID required' },
        { status: 400 }
      );
    }

    await prisma.co2Benchmark.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Benchmark deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting CO2 benchmark:', error);
    return NextResponse.json(
      { error: 'Failed to delete benchmark' },
      { status: 500 }
    );
  }
}