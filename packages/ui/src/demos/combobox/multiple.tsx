'use client';

import * as React from 'react';
import { Combobox } from '../../components/combobox';
import { Field } from '../../components/field';

const topics = [
  {
    label: 'Languages',
    items: [
      { value: 'typescript', label: 'TypeScript' },
      { value: 'rust', label: 'Rust' },
      { value: 'go', label: 'Go' },
      { value: 'python', label: 'Python' },
    ],
  },
  {
    label: 'Frontend',
    items: [
      { value: 'react', label: 'React' },
      { value: 'tailwindcss', label: 'Tailwind CSS' },
      { value: 'accessibility', label: 'Accessibility' },
    ],
  },
  {
    label: 'Infrastructure',
    items: [
      { value: 'postgres', label: 'Postgres' },
      { value: 'docker', label: 'Docker' },
      { value: 'edge', label: 'Edge functions' },
    ],
  },
];

export function Multiple() {
  const [value, setValue] = React.useState(['typescript', 'react']);

  return (
    <Field className="max-w-sm">
      <Field.Label>Topics</Field.Label>
      <Combobox multiple value={value} onValueChange={setValue}>
        <Field.Control>
          <Combobox.Input id="repo-topics" placeholder="Add topics" />
        </Field.Control>
        <Combobox.Content>
          <Combobox.Empty>No topics match.</Combobox.Empty>
          {topics.map((group, index) => (
            <React.Fragment key={group.label}>
              {index > 0 && <Combobox.Separator />}
              <Combobox.Group>
                <Combobox.Label>{group.label}</Combobox.Label>
                {group.items.map((topic) => (
                  <Combobox.Item key={topic.value} value={topic.value}>
                    {topic.label}
                  </Combobox.Item>
                ))}
              </Combobox.Group>
            </React.Fragment>
          ))}
        </Combobox.Content>
      </Combobox>
      <Field.Description>Topics help people find your repository in search.</Field.Description>
    </Field>
  );
}
