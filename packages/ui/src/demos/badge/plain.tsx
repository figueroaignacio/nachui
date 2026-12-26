import { Badge } from '../../components/badge';
import { Flex } from '../../layout/flex';

const plans = [
  { label: 'Pro', variant: 'default' },
  { label: 'Beta', variant: 'secondary' },
  { label: 'Paid', variant: 'success' },
  { label: 'Past due', variant: 'warning' },
  { label: 'Failed', variant: 'destructive' },
  { label: 'v2.4.0', variant: 'outline' },
] as const;

export function Plain() {
  return (
    <Flex wrap="wrap" gap="2" className="bg-card w-full max-w-sm rounded-lg p-4 shadow-sm">
      {plans.map((plan) => (
        <Badge key={plan.label} shape="plain" variant={plan.variant}>
          {plan.label}
        </Badge>
      ))}
    </Flex>
  );
}
