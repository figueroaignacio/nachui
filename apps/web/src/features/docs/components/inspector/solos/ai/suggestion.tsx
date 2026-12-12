'use client';

import { Suggestion } from '@repo/ui/ai/suggestion';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Suggestion',
  scope: { Suggestion },
  controls: {
    variant: choice(['outline', 'secondary', 'ghost'], 'outline'),
    size: choice(['sm', 'md', 'lg'], 'md'),
  },
  render: ({ variant, size }) => (
    <Suggestion.Group>
      <Suggestion suggestion="How do I install NachUI?" variant={variant} size={size} />
      <Suggestion suggestion="What is a brick?" variant={variant} size={size} />
    </Suggestion.Group>
  ),
});
