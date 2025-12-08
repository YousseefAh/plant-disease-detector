import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PlantAnalysis from '@/models/PlantAnalysis';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const cropType = searchParams.get('cropType');
    const skip = (page - 1) * limit;

    // Build query
    const query = {};
    if (cropType && cropType !== 'all') {
      query.cropType = cropType;
    }

    // Get total count
    const total = await PlantAnalysis.countDocuments(query);

    // Get analyses with pagination
    const analyses = await PlantAnalysis.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-rawResponse') // Exclude raw response for list view
      .lean();

    return NextResponse.json({
      success: true,
      data: {
        analyses: analyses.map(a => ({
          ...a,
          _id: a._id.toString(),
        })),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('History API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
