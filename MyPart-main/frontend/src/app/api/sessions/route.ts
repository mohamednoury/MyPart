import { NextResponse } from 'next/server';
import { getGrpcClient, SessionListResponse, Session } from '@/lib/grpcClient';
import { ServiceError } from '@grpc/grpc-js';

export const dynamic = 'force-dynamic';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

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

    // Fallback: try REST API if gRPC is unavailable
    try {
      const resp = await fetch(`${BACKEND_URL}/api/classes`, { cache: 'no-store' });
      const json = await resp.json();

      if (!resp.ok) {
        return NextResponse.json(
          { error: json?.error || 'Failed to fetch sessions via REST' },
          { status: resp.status }
        );
      }

      // REST returns an array of sessions compatible with Session type
      const sessions = json as Session[];
      return NextResponse.json(sessions);
    } catch (restErr) {
      console.error('REST Fallback Error:', restErr);
      return NextResponse.json(
        { error: grpcError.details || 'Failed to fetch sessions via gRPC and REST fallback' },
        { status: 500 }
      );
    }
  }
}