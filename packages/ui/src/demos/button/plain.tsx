import { Button } from '../../components/button';
import { Flex } from '../../layout/flex';

export function Plain() {
  return (
    <Flex
      align="center"
      justify="between"
      gap="4"
      className="bg-card w-full max-w-lg rounded-lg p-4 shadow-sm"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">2 unsaved changes</p>
        <p className="text-muted-foreground truncate text-xs">Billing address and tax ID</p>
      </div>
      <Flex align="center" gap="2">
        <Button shape="plain" variant="outline" size="sm">
          Discard
        </Button>
        <Button shape="plain" size="sm">
          Save
        </Button>
      </Flex>
    </Flex>
  );
}
