import { Bubble } from '../../components/bubble';

export function Plain() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Bubble.Group shape="plain" align="start">
        <Bubble shape="plain" variant="secondary">
          <Bubble.Content>Can you review the invoice export?</Bubble.Content>
        </Bubble>
        <Bubble shape="plain" variant="secondary">
          <Bubble.Content>It is the last one before the release.</Bubble.Content>
        </Bubble>
      </Bubble.Group>
      <Bubble shape="plain" align="end">
        <Bubble.Content>On it, give me ten minutes.</Bubble.Content>
      </Bubble>
    </div>
  );
}
