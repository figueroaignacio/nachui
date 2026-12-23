import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';

export const runtime = 'edge';

const SECTIONS = {
  docs: {
    title: 'Documentation',
    chip: 'DOCUMENTATION',
    accent: '#eae5dd',
    fill: '#262422',
    border: '#3b3836',
  },
  bricks: {
    title: 'Bricks',
    chip: 'UI COMPONENTS',
    accent: '#eae5dd',
    fill: '#262422',
    border: '#3b3836',
  },
};

function isSection(value: string): value is keyof typeof SECTIONS {
  return Object.hasOwn(SECTIONS, value);
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isSection(section)) return new Response('Not found', { status: 404 });

  const look = SECTIONS[section];
  const { searchParams } = req.nextUrl;
  const title = searchParams.get('title') ?? searchParams.get('name') ?? look.title;
  const description = searchParams.get('description') ?? '';
  const count = section === 'bricks' ? searchParams.get('count') : null;
  const topic = section === 'docs' ? (searchParams.get('section') ?? 'docs') : section;
  const crumbs = [...new Set([section, topic].map((crumb) => crumb.toUpperCase()))];

  const fontSize = title.length > 40 ? 48 : title.length > 25 ? 56 : 64;
  const truncatedDesc = description.length > 120 ? `${description.slice(0, 120)}...` : description;

  return new ImageResponse(
    <div
      style={{
        width: 1200,
        height: 630,
        backgroundColor: '#0a0908',
        display: 'flex',
        flexDirection: 'column',
        padding: '72px 80px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={`v${i}`}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: ((i + 1) * 1200) / 9,
            width: 1,
            backgroundColor: '#141211',
          }}
        />
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={`h${i}`}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: ((i + 1) * 630) / 5,
            height: 1,
            backgroundColor: '#141211',
          }}
        />
      ))}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 52,
          fontFamily: 'monospace',
        }}
      >
        <span style={{ color: '#eae5dd', fontSize: 13, letterSpacing: '0.12em' }}>NACHUI</span>
        {crumbs.map((crumb) => (
          <div key={crumb} style={{ display: 'flex', gap: 10 }}>
            <span style={{ color: '#4c4845', fontSize: 13 }}>/</span>
            <span style={{ color: '#918b83', fontSize: 13, letterSpacing: '0.08em' }}>{crumb}</span>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            backgroundColor: look.fill,
            border: `1px solid ${look.border}`,
            borderRadius: 6,
            padding: '4px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <div style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: look.accent }} />
          <span
            style={{
              color: look.accent,
              fontSize: 12,
              fontFamily: 'monospace',
              letterSpacing: '0.1em',
            }}
          >
            {look.chip}
          </span>
        </div>
        {count && (
          <div
            style={{
              backgroundColor: '#141211',
              border: '1px solid #4c4845',
              borderRadius: 6,
              padding: '4px 12px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                color: '#b6b0a8',
                fontSize: 12,
                fontFamily: 'monospace',
                letterSpacing: '0.08em',
              }}
            >
              {count} COMPONENTS
            </span>
          </div>
        )}
      </div>

      <div style={{ width: 44, height: 2, backgroundColor: '#eae5dd', marginBottom: 32 }} />

      <div
        style={{
          fontSize,
          fontWeight: 600,
          color: '#efebe3',
          lineHeight: 1.12,
          letterSpacing: '-0.025em',
          marginBottom: 24,
          maxWidth: 960,
          fontFamily: 'sans-serif',
        }}
      >
        {title}
      </div>

      {truncatedDesc && (
        <div
          style={{
            fontSize: 21,
            color: '#b6b0a8',
            lineHeight: 1.55,
            maxWidth: 800,
            fontFamily: 'sans-serif',
          }}
        >
          {truncatedDesc}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          bottom: 56,
          left: 80,
          right: 80,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'monospace',
        }}
      >
        <span style={{ color: '#4c4845', fontSize: 13, letterSpacing: '0.05em' }}>
          {`nachui.tech/${section}`}
        </span>
        <div style={{ display: 'flex', gap: 7 }}>
          {[true, false, false].map((accent, i) => (
            <div
              key={i}
              style={{
                width: 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: accent ? '#eae5dd' : '#2b2a28',
              }}
            />
          ))}
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
