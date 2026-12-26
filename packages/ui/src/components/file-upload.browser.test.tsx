import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { FileUpload } from './file-upload';

it('swallows the sheet and hands the file back below the slot', async () => {
  const { container } = await render(
    <FileUpload multiple>
      <FileUpload.Dropzone>Drop files</FileUpload.Dropzone>
      <FileUpload.List />
    </FileUpload>,
  );
  const zone = container.querySelector<HTMLElement>('[data-slot="file-upload-dropzone"]')!;
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
  await userEvent.upload(input, new File(['a'], 'a.txt', { type: 'text/plain' }));
  await expect
    .poll(() => parseFloat(zone.style.getPropertyValue('--slot-feed')))
    .toBeGreaterThan(10);
  await expect
    .poll(() => zone.style.getPropertyValue('--slot-feed'), { timeout: 3000 })
    .toBe('0px');
  await userEvent.upload(input, new File(['bb'], 'b.txt', { type: 'text/plain' }));
  await expect
    .poll(() => container.querySelectorAll('[data-slot="file-upload-item"]').length)
    .toBe(2);
  await new Promise((resolve) => setTimeout(resolve, 900));

  const list = container.querySelector('[data-slot="file-upload-list"]')!.getBoundingClientRect();
  const drop = zone.getBoundingClientRect();
  expect(Math.abs(list.top - drop.bottom)).toBeLessThan(1);
  expect(list.width).toBeLessThan(drop.width);
});
