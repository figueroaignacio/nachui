'use client';

import { Field } from '../../components/field';
import { Select } from '../../components/select';

const regions = [
  { value: 'us-east-1', label: 'US East, Virginia' },
  { value: 'us-west-2', label: 'US West, Oregon' },
  { value: 'eu-central-1', label: 'Europe, Frankfurt' },
  { value: 'sa-east-1', label: 'South America, Sao Paulo' },
  { value: 'ap-southeast-1', label: 'Asia Pacific, Singapore' },
];

export function Plain() {
  return (
    <Field className="max-w-sm">
      <Field.Label>Deployment region</Field.Label>
      <Select variant="plain" defaultValue="eu-central-1">
        <Field.Control>
          <Select.Trigger id="deploy-region-plain" placeholder="Select a region" />
        </Field.Control>
        <Select.Content>
          {regions.map((region) => (
            <Select.Item key={region.value} value={region.value}>
              {region.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select>
      <Field.Description>Your database is created in the same region.</Field.Description>
    </Field>
  );
}
