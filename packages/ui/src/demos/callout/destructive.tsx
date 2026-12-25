import { Callout } from '../../components/callout';

export function Destructive() {
  return (
    <Callout variant="destructive" className="max-w-lg">
      <Callout.Title>This cannot be undone</Callout.Title>
      <Callout.Content>
        Deleting a project removes its deploys, environment variables, and request logs. Custom
        domains are released and can be claimed by anyone.
      </Callout.Content>
    </Callout>
  );
}
