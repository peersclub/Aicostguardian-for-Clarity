import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { co2AggregationService } from '@/lib/services/co2-aggregation.service';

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
    const level = searchParams.get('level') || 'user';
    const period = searchParams.get('period') as 'daily' | 'weekly' | 'monthly' | 'yearly' || 'monthly';
    const entityId = searchParams.get('id');

    let stats;

    switch (level) {
      case 'user':
        const userId = entityId || session.user.id;
        stats = await co2AggregationService.aggregateUserCo2(userId, period);
        break;

      case 'organization':
        if (!entityId && !session.user.organizationId) {
          return NextResponse.json(
            { error: 'Organization ID required' },
            { status: 400 }
          );
        }
        const orgId = entityId || session.user.organizationId;
        stats = await co2AggregationService.aggregateOrgCo2(orgId, period);
        break;

      case 'thread':
        if (!entityId) {
          return NextResponse.json(
            { error: 'Thread ID required' },
            { status: 400 }
          );
        }
        stats = await co2AggregationService.aggregateThreadCo2(entityId);
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid level. Must be user, organization, or thread' },
          { status: 400 }
        );
    }

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching CO2 stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch CO2 stats' },
      { status: 500 }
    );
  }
}