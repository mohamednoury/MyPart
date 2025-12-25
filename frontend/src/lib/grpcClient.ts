import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';

export interface GrpcService {
  GetSessions: (
    request: Record<string, never>,
    callback: (error: grpc.ServiceError | null, response: SessionListResponse) => void
  ) => void;
}

// Updated interface to match service.proto and SessionsPage.tsx
export interface Session {
  session_id: string;
  course_name: string;
  filiere: string;
  datetime: string;
  teacher_name: string;
  qrcode: string;
  is_active: boolean;
}

export interface SessionListResponse {
  sessions: Session[];
}

const PROTO_PATH = path.join(process.cwd(), '../backend/protos/service.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true, // Preserves snake_case (session_id, course_name)
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as unknown as {
  myservice: {
    Greeter: grpc.ServiceClientConstructor;
  };
};

const myservice = protoDescriptor.myservice;

let client: GrpcService | null = null;

export const getGrpcClient = (): GrpcService => {
  if (!client) {
    client = new myservice.Greeter(
      '127.0.0.1:50051',
      grpc.credentials.createInsecure()
    ) as unknown as GrpcService;
  }
  return client;
};