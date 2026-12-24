import { zodResolver } from '@hookform/resolvers/zod';
import type { Resolver } from 'react-hook-form';
import type { z } from 'zod';

/**
 * Wrap zodResolver so TypeScript does not hit "instantiation excessively deep"
 * on Zod + react-hook-form inference.
 */
export function formResolver<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
): Resolver<z.infer<TSchema>> {
  // Cast through unknown so tsc does not instantiate zodResolver's deep generics.
  return (zodResolver as (input: unknown) => Resolver<z.infer<TSchema>>)(schema);
}
