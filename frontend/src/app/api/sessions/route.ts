import { NextResponse } from 'next/server';
import { getGrpcClient, SessionListResponse } from '@/lib/grpcClient';
import { ServiceError } from '@grpc/grpc-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = getGrpcClient();

    const data = await new Promise<SessionListResponse>((resolve, reject) => {
      client.GetSessions({}, (err: ServiceError | null, response: SessionListResponse) => {
        if (err) {
          reject(err);
        } else {
          resolve(response);
        }
      });
    });

    return NextResponse.json(data.sessions);

  } catch (error) {
    // Type assertion for the error to access properties safely
    const grpcError = error as ServiceError;
    console.error('gRPC Error:', grpcError);
    
    return NextResponse.json(
      { error: grpcError.details || 'Failed to fetch sessions via gRPC' },
      { status: 500 }
    );
  }
}