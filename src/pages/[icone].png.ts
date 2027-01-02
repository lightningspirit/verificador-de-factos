import type { APIContext } from 'astro';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { png } from '../lib/partilha';

// O favicon em PNG: o iPhone não aceita SVG no ecrã principal, e os dados estruturados pedem um logótipo em imagem.
export const getStaticPaths = () => [
  { params: { icone: 'apple-touch-icon' }, props: { lado: 180 } },
  { params: { icone: 'logo' }, props: { lado: 512 } },
];
export const GET = async ({ props }: APIContext<{ lado: number }>) =>
  png(await sharp(await readFile('public/favicon.svg'), { density: (72 * props.lado) / 32 }).resize(props.lado).png().toBuffer());
