import { ZodPipe } from '../../common/zod.pipe';
import {
  baseDirSchema,
  chatSchema,
  createProjectSchema,
  pullRequestSchema,
  renameSchema,
  restoreSchema,
} from './studio.schemas';

describe('Studio request bodies', () => {
  it('starts a project from any prompt, or none', () => {
    const pipe = new ZodPipe(createProjectSchema);
    expect(pipe.transform({ prompt: 'x'.repeat(600) }).prompt).toHaveLength(500);
    expect(pipe.transform({ prompt: 3 })).toEqual({ prompt: '' });
    expect(pipe.transform(undefined)).toEqual({ prompt: '' });
  });

  it('collapses spaces in names and limits them to 80 characters', () => {
    const pipe = new ZodPipe(renameSchema);
    expect(pipe.transform({ name: '  Billing   page ' })).toEqual({ name: 'Billing page' });
    for (const name of ['   ', 'x'.repeat(81), 7, undefined]) {
      expect(() => pipe.transform({ name })).toThrow('Enter a name of 1 to 80 characters.');
    }
  });

  it('reads versions as whole numbers', () => {
    const pipe = new ZodPipe(restoreSchema);
    expect(pipe.transform({ version: '2' })).toEqual({ version: 2 });
    expect(() => pipe.transform({ version: 'two' })).toThrow('Choose a version of this project.');
    expect(() => pipe.transform({ version: 1.5 })).toThrow('Choose a version of this project.');
  });

  it('falls back to the flash model', () => {
    const pipe = new ZodPipe(chatSchema);
    expect(pipe.transform({ message: 'm', model: 'pro' }).model).toBe('pro');
    expect(pipe.transform({ message: 'm', model: 'other' }).model).toBe('flash');
  });

  it('checks the repository, the branch and the folder of a pull request', () => {
    const pipe = new ZodPipe(pullRequestSchema);
    const input = { repo: ' acme/app ', base: 'main' };
    expect(pipe.transform(input)).toEqual({ repo: 'acme/app', base: 'main', baseDir: 'src' });
    expect(() => pipe.transform({ ...input, repo: 'acme/app/../x' })).toThrow(
      'Choose a repository like owner/name.',
    );
    expect(() => pipe.transform({ repo: 'acme/app' })).toThrow('Enter the branch to merge into.');
    expect(() => pipe.transform({ ...input, baseDir: '../x' })).toThrow(
      'Enter a folder like src or app/src.',
    );
  });

  it('defaults the export folder to src', () => {
    expect(new ZodPipe(baseDirSchema).transform(undefined)).toBe('src');
  });
});
