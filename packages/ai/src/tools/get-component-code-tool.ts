import { tool, type Tool, type UIToolInvocation } from 'ai';
import { z } from 'zod';

export type ComponentSource = {
  slug: string;
  code: string;
  dependencies?: string[] | null;
};

/** What a registry lookup found. Ambiguity is a result, not an error. */
export type ComponentLookup =
  | { status: 'found'; component: ComponentSource }
  | { status: 'not-found' }
  | { status: 'invalid' }
  | { status: 'ambiguous'; candidates: string[] };

/** Data access the tool needs. The API wires it to its registry repository. */
export type GetComponent = (name: string) => Promise<ComponentLookup>;

const inputSchema = z.object({
  componentName: z
    .string()
    .min(1)
    .max(100)
    .describe('Component name (`button`) or full name (`ui/button`)'),
});

const outputSchema = z.discriminatedUnion('found', [
  z.object({
    found: z.literal(true),
    componentName: z.string(),
    code: z.string(),
    dependencies: z.array(z.string()).optional(),
  }),
  z.object({ found: z.literal(false), message: z.string() }),
]);

export type GetComponentCodeInput = z.infer<typeof inputSchema>;
export type GetComponentCodeOutput = z.infer<typeof outputSchema>;
export type GetComponentCodeTool = Tool<GetComponentCodeInput, GetComponentCodeOutput>;

export function createGetComponentCodeTool(getComponent: GetComponent): GetComponentCodeTool {
  return tool({
    description:
      'Get the real source code of a NachUI component from the registry. Accepts a name (`button`) or a full name (`ui/button`).',
    inputSchema,
    outputSchema,
    execute: async ({ componentName }): Promise<GetComponentCodeOutput> => {
      try {
        const result = await getComponent(componentName);

        if (result.status === 'ambiguous') {
          return {
            found: false,
            message: `"${componentName}" matches more than one component: ${result.candidates.join(', ')}. Call getComponentCode again with the full name that fits the question. If you can't tell which one the user means, ask them.`,
          };
        }

        if (result.status === 'invalid') {
          return {
            found: false,
            message: `"${componentName}" is not a valid component name. Retry with lowercase letters, numbers and dashes, like \`button\` or \`ui/button\`.`,
          };
        }

        if (result.status === 'not-found') {
          return {
            found: false,
            message: `NachUI has no component "${componentName}". Tell the user it doesn't exist, and don't write one from memory. Use searchKnowledgeBase to suggest a component that does exist.`,
          };
        }

        return {
          found: true,
          componentName: result.component.slug,
          code: result.component.code,
          dependencies: result.component.dependencies ?? undefined,
        };
      } catch (error) {
        console.error('[getComponentCode] error:', error);
        return {
          found: false,
          message:
            "The registry didn't answer, so the source is unavailable right now. Tell the user to try again in a moment, and don't write the code from memory.",
        };
      }
    },
  });
}

export type ComponentCodeToolInvocation = UIToolInvocation<GetComponentCodeTool>;
