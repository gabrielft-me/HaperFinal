import { Client } from 'pg';
import { Bindings } from '../types/memory';

export async function getDbClient(env: Bindings): Promise<Client> {
  const connectionString = env.HYPERDRIVE?.connectionString || env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('No database connection string found. Check HYPERDRIVE binding or DATABASE_URL env var.');
  }

  const client = new Client({ connectionString });
  await client.connect();
  return client;
}
