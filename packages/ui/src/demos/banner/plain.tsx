'use client';

import { Banner } from '../../components/banner';

export function Plain() {
  return (
    <Banner shape="plain" variant="info" className="max-w-lg">
      <Banner.Content>
        <Banner.Title>Scheduled maintenance on Mar 14</Banner.Title>
        <Banner.Description>The dashboard is read only from 02:00 to 04:00 UTC.</Banner.Description>
      </Banner.Content>
    </Banner>
  );
}
