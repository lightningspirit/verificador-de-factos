import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { esquemaVerificacao } from './lib/esquema';
import { esquemaTermo } from './lib/glossario';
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
  glossario: defineCollection({
    loader: glob({ base: './src/content/glossario', pattern: '*.yaml' }),
    schema: esquemaTermo,
  }),
};
