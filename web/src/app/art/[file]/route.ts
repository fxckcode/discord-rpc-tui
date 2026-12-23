import sharp from 'sharp';
import { findPresence, presences } from '@/data/presences';
import { artToSvg } from '@/lib/art-svg';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return presences.filter(({ art }) => !art.image).map(({ id }) => ({ file: `${id}.png` }));
}

/** Discord needs a PNG, so each presence's artwork is rendered at build time. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const presence = findPresence(file.replace(/\.png$/, ''));
  if (!presence) return new Response('Not found', { status: 404 });

  const png = await sharp(Buffer.from(artToSvg(presence.art))).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
