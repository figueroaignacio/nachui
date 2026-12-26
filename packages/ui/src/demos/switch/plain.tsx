import { Switch } from '../../components/switch';

const settings = [
  { id: 'plain-auto-deploy', label: 'Deploy on push to main', defaultChecked: true },
  { id: 'plain-preview-urls', label: 'Preview URL for every pull request', defaultChecked: true },
  { id: 'plain-maintenance', label: 'Maintenance mode', defaultChecked: false },
];

export function Plain() {
  return (
    <div className="bg-card w-full max-w-lg rounded-lg shadow-sm">
      {settings.map((setting) => (
        <div
          key={setting.id}
          className="border-border flex items-center justify-between gap-4 border-b p-3.5 last:border-b-0"
        >
          <span id={`${setting.id}-label`} className="text-sm">
            {setting.label}
          </span>
          <Switch
            variant="plain"
            aria-labelledby={`${setting.id}-label`}
            defaultChecked={setting.defaultChecked}
          />
        </div>
      ))}
    </div>
  );
}
