'use client';

import { FileUpload } from '../../components/file-upload';
import { CloudUploadIcon } from '../../icons/cloud-upload';

export function Plain() {
  return (
    <FileUpload variant="plain" className="max-w-lg" maxSize={5 * 1024 * 1024}>
      <FileUpload.Dropzone>
        <CloudUploadIcon />
        <p className="text-foreground font-medium">Drop a file here or browse your files</p>
        <p className="text-xs">Any file up to 5 MB</p>
      </FileUpload.Dropzone>
      <FileUpload.List />
      <FileUpload.Errors />
    </FileUpload>
  );
}
