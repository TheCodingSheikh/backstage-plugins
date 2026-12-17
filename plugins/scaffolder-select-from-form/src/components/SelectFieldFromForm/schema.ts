import { z } from 'zod';

export const SelectFieldFromFormConfigSchema = z.object({
  /**
   * The list in the form whose entries are offered, as a dot path from the
   * top of the form: `databases`, or `network.zones`. It may be on an
   * earlier page.
   */
  from: z.string(),

  /**
   * The property of each entry to offer, when the entries are objects.
   * Leave out for a list of strings.
   */
  value: z.string().optional(),

  /** Fixed choices, offered before the form's own. */
  extra: z.array(z.string()).optional(),
});

export type SelectFieldFromFormConfig = z.infer<
  typeof SelectFieldFromFormConfigSchema
>;

export const SelectFieldFromFormSchema = {
  returnValue: {
    type: 'string' as const,
    description:
      'The entry picked. With `type: array` on the field, the entries picked.',
  },
  uiOptions: {
    type: 'object' as const,
    properties: {
      from: {
        type: 'string' as const,
        description:
          'The list in the form whose entries are offered, as a dot path from the top of the form (e.g. "databases").',
      },
      value: {
        type: 'string' as const,
        description:
          'The property of each entry to offer, when the entries are objects (e.g. "name").',
      },
      extra: {
        type: 'array' as const,
        items: { type: 'string' as const },
        description: "Fixed choices, offered before the form's own.",
      },
    },
    required: ['from'],
  },
};
