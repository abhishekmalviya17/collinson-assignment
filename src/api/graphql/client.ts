import { graphql, type DocumentNode, print } from 'graphql';
import { ApiError } from '@/api/rest/client';
import { schema } from './schema';
import { rootValue } from './resolvers';

type Variables = Record<string, unknown>;

/**
 * Execute a GraphQL operation against the in-app executable schema.
 *
 * Mirrors the shape of a remote GraphQL client (e.g. graphql-request), so
 * swapping in a real endpoint later means changing only this function.
 */
export async function request<TData>(
  query: string | DocumentNode,
  variables?: Variables,
): Promise<TData> {
  const source = typeof query === 'string' ? query : print(query);

  const result = await graphql({
    schema,
    source,
    rootValue,
    variableValues: variables,
  });

  if (result.errors?.length) {
    // Surface the first resolver error, preserving ApiError details.
    const original = result.errors[0]?.originalError;
    if (original instanceof ApiError) throw original;
    throw new ApiError(result.errors[0]?.message ?? 'GraphQL request failed.');
  }

  return result.data as TData;
}
