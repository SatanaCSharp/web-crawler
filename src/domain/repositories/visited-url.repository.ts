import type { Redis } from 'ioredis';
import type { VisitedUrlRepository } from '../../types';

const VISITED_SET_KEY = 'visited_urls';

const add =  (connection: Redis) => async (url: string): Promise<boolean> => {
  const result = await connection.sadd(VISITED_SET_KEY, url);
  return result === 1;
};

 const count =(connection: Redis) => async (): Promise<number> => {
  return connection.scard(VISITED_SET_KEY);
};


 export const createVisitedUrlRepository =  (connection: Redis): VisitedUrlRepository => ({
  add: add(connection),
   count: count(connection),
 } as const);
