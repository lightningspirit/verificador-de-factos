import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { esquemaVerificacao } from './lib/esquema';
import { esquemaTermo } from './lib/glossario';
import { esquemaMito } from './lib/mitos';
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
  mitos: defineCollection({
    loader: glob({ base: './src/content/mitos', pattern: '*.yaml' }),
    schema: esquemaMito,
  }),
  glossario: defineCollection({
    loader: glob({ base: './src/content/glossario', pattern: '*.yaml' }),
    schema: esquemaTermo,
  }),
};
