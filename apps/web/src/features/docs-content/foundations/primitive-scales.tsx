import primitives from '@nachui/ui/tokens/themes/nachui/primitives.tokens.json';
import { formatColor } from '@nachui/ui/tokens/lib/format';

import type { Locale } from './theme';
import { colorGroups, type TokenTree } from './tokens';

const copy = {
  en: {
    ivory: ['Ivory', 'The ground of light mode and the text of dark mode.'],
    sand: ['Sand', 'Quiet fills: secondary controls, hover and selection.'],
    taupe: ['Taupe', 'Lines and secondary text in both modes.'],
    charcoal: ['Charcoal', 'The ground of dark mode, the ink and main action of light mode.'],
  },
  es: {
    ivory: ['Crudo', 'El fondo del modo claro y el texto del oscuro.'],
    sand: ['Arena', 'Rellenos suaves: controles secundarios, hover y selección.'],
    taupe: ['Taupe', 'Líneas y texto secundario en los dos modos.'],
    charcoal: ['Carbón', 'El fondo del modo oscuro, la tinta y la acción principal del claro.'],
  },
} as const;

const scales = colorGroups(primitives as unknown as TokenTree);

export function PrimitiveScales({ locale = 'en' }: { locale?: Locale }) {
  const t = copy[locale];

  return (
    <div className="my-8 space-y-8">
      {scales.map(({ group, tokens }) => {
        const [name, purpose] = t[group as keyof typeof t];
        return (
          <section key={group} aria-label={name}>
            <p className="text-foreground m-0 text-sm font-medium">{name}</p>
            <p className="text-muted-foreground m-0 text-sm">{purpose}</p>
            <ul className="m-0 mt-3 grid list-none grid-cols-[repeat(auto-fit,minmax(3.5rem,1fr))] gap-x-1 gap-y-3 p-0">
              {tokens.map((token) => (
                <li key={token.name} className="m-0 min-w-0 p-0">
                  <span
                    aria-hidden="true"
                    className="block h-12 rounded-sm shadow-xs"
                    style={{ backgroundColor: formatColor(token.value) }}
                  />
                  <span className="text-foreground mt-1.5 block font-mono text-xs">
                    {token.name}
                  </span>
                  <span className="text-muted-foreground block font-mono text-[11px]">
                    {token.value.hex}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
