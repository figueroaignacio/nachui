'use client';

import { Avatar } from '../../components/avatar';

const people = [
  {
    name: 'Nicolas Vazquez',
    initials: 'NV',
    src: 'https://github.com/nicvazquezdev.png',
    status: 'Online',
    dot: undefined,
  },
  {
    name: 'Rhea Kapoor',
    initials: 'RK',
    src: undefined,
    status: 'In a meeting',
    dot: 'bg-destructive',
  },
  {
    name: 'Tomas Ovalle',
    initials: 'TO',
    src: undefined,
    status: 'Away',
    dot: 'bg-warning',
  },
];

export function Status() {
  return (
    <div className="bg-card flex w-full max-w-sm flex-col gap-4 rounded-lg p-4 shadow-sm">
      {people.map((person) => (
        <div key={person.name} className="flex items-center gap-3">
          <Avatar>
            {person.src ? <Avatar.Image src={person.src} alt={person.name} /> : null}
            <Avatar.Fallback>{person.initials}</Avatar.Fallback>
            <Avatar.Status label={person.status} className={person.dot} />
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{person.name}</p>
            <p className="text-muted-foreground truncate text-xs">{person.status}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
