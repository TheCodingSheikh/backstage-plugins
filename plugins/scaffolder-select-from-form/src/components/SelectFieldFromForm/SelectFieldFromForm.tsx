import FormControl from '@material-ui/core/FormControl';
import FormHelperText from '@material-ui/core/FormHelperText';
import InputLabel from '@material-ui/core/InputLabel';
import MenuItem from '@material-ui/core/MenuItem';
import Select from '@material-ui/core/Select';
import { FieldExtensionComponentProps } from '@backstage/plugin-scaffolder-react';
import {
  SelectFieldFromFormConfig,
  SelectFieldFromFormConfigSchema,
} from './schema';

function get(obj: unknown, path: string): unknown {
  let result: unknown = obj;
  for (const key of path.split('.')) {
    if (result === null || result === undefined || typeof result !== 'object') {
      return undefined;
    }
    result = (result as Record<string, unknown>)[key];
  }
  return result;
}

/**
 * The position of the list entry a field sits in, when that list is the one
 * it reads from: a role does not offer itself as one it is a member of.
 */
export function ownIndex(
  id: string | undefined,
  from: string,
): number | undefined {
  const prefix = `root_${from.split('.').join('_')}_`;
  if (!id?.startsWith(prefix)) {
    return undefined;
  }
  const match = /^(\d+)(_|$)/.exec(id.slice(prefix.length));
  return match ? Number(match[1]) : undefined;
}

/** What the field offers: the fixed choices, then the form's own, each once. */
export function choices(
  formData: unknown,
  options: SelectFieldFromFormConfig,
  id?: string,
): string[] {
  const list = get(formData, options.from);
  const own = ownIndex(id, options.from);
  const found = (Array.isArray(list) ? list : [])
    .filter((_, index) => index !== own)
    .map(entry => (options.value ? get(entry, options.value) : entry))
    .filter(
      entry =>
        (typeof entry === 'string' && entry.trim() !== '') ||
        typeof entry === 'number',
    )
    .map(String);
  return Array.from(new Set([...(options.extra ?? []), ...found]));
}

export const SelectFieldFromForm = (
  props: FieldExtensionComponentProps<string | string[]>,
) => {
  const {
    formContext,
    formData,
    idSchema,
    name,
    onChange,
    rawErrors,
    required,
    schema,
    uiSchema,
    disabled,
    readonly,
  } = props;

  const parsed = SelectFieldFromFormConfigSchema.safeParse(
    uiSchema?.['ui:options'],
  );
  const id = idSchema?.$id;
  const multiple = schema.type === 'array';
  const offered = parsed.success
    ? choices(formContext?.formData, parsed.data, id)
    : [];

  let picked: string[] = [];
  if (Array.isArray(formData)) {
    picked = formData;
  } else if (formData) {
    picked = [formData];
  }
  // Picked, then renamed or taken off its list: still shown, as an error.
  const gone = picked.filter(entry => !offered.includes(entry));

  const label = (uiSchema?.['ui:title'] as string) ?? schema.title ?? name;
  const description =
    (uiSchema?.['ui:description'] as string) ?? schema.description;

  let problem: string | undefined;
  if (!parsed.success) {
    problem = 'SelectFieldFromForm needs ui:options.from';
  } else if (gone.length) {
    problem = `${gone.join(', ')}: not in the list any more`;
  }
  const empty = parsed.success && !offered.length && !gone.length;

  return (
    <FormControl
      fullWidth
      margin="normal"
      required={required}
      error={Boolean(problem) || Boolean(rawErrors?.length)}
      disabled={disabled || readonly}
    >
      <InputLabel id={`${id}-label`}>{label}</InputLabel>
      <Select
        labelId={`${id}-label`}
        id={id}
        multiple={multiple}
        value={multiple ? picked : picked[0] ?? ''}
        renderValue={selected =>
          Array.isArray(selected) ? selected.join(', ') : (selected as string)
        }
        onChange={event => {
          const next = event.target.value as string | string[];
          if (Array.isArray(next)) {
            onChange(next.length ? next : undefined);
          } else {
            onChange(next === '' ? undefined : next);
          }
        }}
      >
        {!multiple && !required && (
          <MenuItem value="">
            <em>None</em>
          </MenuItem>
        )}
        {[...offered, ...gone].map(entry => (
          <MenuItem key={entry} value={entry}>
            {entry}
          </MenuItem>
        ))}
        {empty && (
          <MenuItem disabled value="">
            Nothing to pick yet
          </MenuItem>
        )}
      </Select>
      {problem && <FormHelperText>{problem}</FormHelperText>}
      {description && <FormHelperText>{description}</FormHelperText>}
    </FormControl>
  );
};
