import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';

export const alt = siteConfig.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: '#090a13',
          color: '#edecf7'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 44 }}>
          <div style={{ width: 34, height: 34, background: '#ff5a1f', transform: 'rotate(45deg)', borderRadius: 4 }} />
          {siteConfig.name}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 112, lineHeight: 1, letterSpacing: -5 }}>
          <span>Tell your agent.</span>
          <span>Discord follows.</span>
        </div>
      </div>
    ),
    size
  );
}
