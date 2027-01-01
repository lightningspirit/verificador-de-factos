import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { esquemaVerificacao } from './lib/esquema';
import { esquemaTematica } from './lib/tematicas';

export const collections = {
  verificacoes: defineCollection({
    loader: glob({ base: './src/content/verificacoes', pattern: '**/*.yaml' }),
    schema: esquemaVerificacao,
  }),
  tematicas: defineCollection({
    loader: glob({ base: './src/content/tematicas', pattern: '*.yaml' }),
    schema: esquemaTematica,
  }),
};
