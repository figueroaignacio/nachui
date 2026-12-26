import { cn } from '@nachui/ui/lib/cn';

import { FocusLetters } from '@/components/common/focus-letters';
import { splitRows } from '@/features/landing/lib/name-rows';

const ROWS = 7;
const MIDDLE = 3;
const COPIES = [0, 1];

interface NameWallProps {
  names: string[];
  playing: boolean;
}

export function NameWall({ names, playing }: NameWallProps) {
  return (
    <div
      aria-hidden="true"
      className="font-heading mx-auto w-full max-w-[47.5rem] overflow-clip mask-[linear-gradient(to_right,transparent,#000_22%,#000_78%,transparent)] text-[1.375rem] leading-10 font-medium tracking-[-0.025em] select-none md:text-2xl md:leading-11"
    >
      {splitRows(names, ROWS).map((row, index) => (
        <div
          key={index}
          className={cn(
            'relative',
            index === MIDDLE && 'flex h-26 items-center justify-center md:h-29.5',
          )}
        >
          <div
            className={cn(
              index === MIDDLE &&
                'absolute inset-0 flex items-center mask-[linear-gradient(to_right,#000_calc(50%-var(--gap)-2.5rem),transparent_calc(50%-var(--gap)),transparent_calc(50%+var(--gap)),#000_calc(50%+var(--gap)+2.5rem))] [--gap:6.75rem] md:[--gap:8rem]',
            )}
          >
            <div
              style={{
                animationDuration: `${140 + ((index * 37) % 50)}s`,
                animationDelay: `${-(index * 17 + 9)}s`,
                animationDirection: index % 2 ? 'reverse' : 'normal',
                animationPlayState: playing ? 'running' : 'paused',
              }}
              className="name-drift text-muted-foreground flex w-max opacity-50 blur-[2.2px]"
            >
              {COPIES.flatMap((copy) =>
                row.map((name) => (
                  <span key={`${name}-${copy}`} className="px-[0.42em] whitespace-nowrap">
                    {name}
                  </span>
                )),
              )}
            </div>
          </div>
          {index === MIDDLE && (
            <FocusLetters
              text="404"
              className="text-foreground relative text-[6.5rem] leading-none font-semibold tracking-[-0.06em] md:text-[8rem]"
            />
          )}
        </div>
      ))}
    </div>
  );
}
