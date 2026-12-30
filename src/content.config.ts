import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { esquemaVerificacao } from './lib/esquema';

export const collections = {
  verificacoes: defineCollection({
    loader: glob({ base: './src/content/verificacoes', pattern: '**/*.yaml' }),
    schema: esquemaVerificacao,
  }),
};
