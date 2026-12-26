import * as React from 'react';

const STEP = 100;

export function flattenChildren(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return [child];
    if (child.type !== React.Fragment) return [child];
    return flattenChildren(child.props.children).map((inner, index) =>
      React.isValidElement(inner)
        ? React.cloneElement(inner, { key: `${child.key}${inner.key ?? index}` })
        : inner,
    );
  });
}

export function orderFlaps(children: React.ReactNode, base = 0, step = STEP): React.ReactNode[] {
  const flaps = flattenChildren(children);
  return flaps.map((child, index) => {
    if (!React.isValidElement<{ style?: React.CSSProperties }>(child)) return child;
    const order = { '--flap': base + (flaps.length - index) * step } as React.CSSProperties;
    return React.cloneElement(child, { style: { ...order, ...child.props.style } });
  });
}
