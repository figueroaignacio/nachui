'use client';

import { FileUpload } from '@repo/ui/components/file-upload';
import { CloudUploadIcon } from '@repo/ui/icons/cloud-upload';

import { defineSolo } from '../define';

export default defineSolo({
  name: 'FileUpload',
  scope: { FileUpload, CloudUploadIcon },
  children: '…',
  controls: {},
  render: () => (
    <FileUpload className="w-96" maxSize={5 * 1024 * 1024}>
      <FileUpload.Dropzone>
        <CloudUploadIcon strokeWidth={1.5} />
        <p className="text-foreground font-medium">Drop a file here or click to browse</p>
        <p className="text-xs">Any file up to 5 MB</p>
      </FileUpload.Dropzone>
      <FileUpload.List />
    </FileUpload>
  ),
});
