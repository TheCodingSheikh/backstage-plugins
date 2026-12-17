import { useState } from 'react';
import Form from '@rjsf/core';
import type { RJSFSchema } from '@rjsf/utils';
import validator from '@rjsf/validator-ajv8';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { choices, ownIndex, SelectFieldFromForm } from './SelectFieldFromForm';

const schema: RJSFSchema = {
  type: 'object' as const,
  properties: {
    databases: {
      type: 'array' as const,
      title: 'Databases',
      items: { type: 'string' as const },
    },
    roles: {
      type: 'array' as const,
      title: 'Roles',
      items: {
        type: 'object' as const,
        properties: {
          name: { type: 'string' as const, title: 'Name' },
          memberOf: {
            type: 'array' as const,
            title: 'Member of',
            items: { type: 'string' as const },
          },
        },
      },
    },
    owner: { type: 'string' as const, title: 'Owner' },
    database: { type: 'string' as const, title: 'Database' },
  },
};

const uiSchema = {
  roles: {
    items: {
      memberOf: {
        'ui:field': 'SelectFieldFromForm',
        'ui:options': { from: 'roles', value: 'name', extra: ['pg_monitor'] },
      },
    },
  },
  owner: {
    'ui:field': 'SelectFieldFromForm',
    'ui:options': { from: 'roles', value: 'name', extra: ['app'] },
  },
  database: {
    'ui:field': 'SelectFieldFromForm',
    'ui:options': { from: 'databases' },
  },
};

// As the scaffolder does: the whole form's answers are in the form's context.
const Wizard = (props: {
  initial: Record<string, unknown>;
  onData: (data: Record<string, unknown>) => void;
}) => {
  const [data, setData] = useState(props.initial);
  return (
    <Form
      schema={schema}
      uiSchema={uiSchema}
      validator={validator}
      fields={{ SelectFieldFromForm: SelectFieldFromForm as any }}
      formData={data}
      formContext={{ formData: data }}
      onChange={event => {
        setData(event.formData);
        props.onData(event.formData);
      }}
    />
  );
};

const open = (name: RegExp) => {
  fireEvent.mouseDown(screen.getByRole('button', { name }));
  return within(screen.getByRole('listbox'))
    .getAllByRole('option')
    .map(option => option.textContent);
};

const pick = (text: string) =>
  fireEvent.click(within(screen.getByRole('listbox')).getByText(text));

describe('SelectFieldFromForm', () => {
  it('offers the entries of a list of strings', () => {
    const onData = jest.fn();
    render(
      <Wizard initial={{ databases: ['documents', 'archive', ''] }} onData={onData} />,
    );
    expect(open(/^Database/)).toEqual(['None', 'documents', 'archive']);
    pick('archive');
    expect(onData).toHaveBeenLastCalledWith(
      expect.objectContaining({ database: 'archive' }),
    );
  });

  it('offers the fixed choices first, then a property of each entry', () => {
    render(
      <Wizard
        initial={{ roles: [{ name: 'reporting' }, { name: 'batch' }, {}] }}
        onData={jest.fn()}
      />,
    );
    expect(open(/^Owner/)).toEqual(['None', 'app', 'reporting', 'batch']);
  });

  it('leaves out the entry the field is in, and picks several', () => {
    const onData = jest.fn();
    render(
      <Wizard
        initial={{ roles: [{ name: 'reporting' }, { name: 'batch' }] }}
        onData={onData}
      />,
    );
    fireEvent.mouseDown(screen.getAllByRole('button', { name: /^Member of/ })[1]);
    const listbox = within(screen.getByRole('listbox'));
    expect(listbox.getAllByRole('option').map(o => o.textContent)).toEqual([
      'pg_monitor',
      'reporting',
    ]);
    fireEvent.click(listbox.getByText('pg_monitor'));
    fireEvent.click(listbox.getByText('reporting'));
    const last = onData.mock.calls[onData.mock.calls.length - 1][0];
    expect(last.roles[1]).toEqual({
      name: 'batch',
      memberOf: ['pg_monitor', 'reporting'],
    });
  });

  it('follows a list that changes, and marks what is gone', () => {
    render(
      <Wizard
        initial={{ databases: ['documents'], database: 'documents' }}
        onData={jest.fn()}
      />,
    );
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'papers' },
    });
    expect(
      screen.getByText('documents: not in the list any more'),
    ).toBeInTheDocument();
    expect(open(/^Database/)).toEqual(['None', 'papers', 'documents']);
  });

  it('says so when there is nothing to pick', () => {
    render(<Wizard initial={{}} onData={jest.fn()} />);
    expect(open(/^Database/)).toEqual(['None', 'Nothing to pick yet']);
  });
});

describe('choices', () => {
  it('lists each entry once', () => {
    expect(
      choices(
        { roles: [{ name: 'app' }, { name: 'a' }, { name: 'a' }] },
        { from: 'roles', value: 'name', extra: ['app'] },
      ),
    ).toEqual(['app', 'a']);
  });

  it('reads a list inside an object', () => {
    expect(choices({ net: { zones: ['a', 'b'] } }, { from: 'net.zones' })).toEqual([
      'a',
      'b',
    ]);
  });
});

describe('ownIndex', () => {
  it('finds the entry a field is in', () => {
    expect(ownIndex('root_roles_2_memberOf', 'roles')).toBe(2);
    expect(ownIndex('root_net_zones_0', 'net.zones')).toBe(0);
  });

  it('is nothing for a field outside the list', () => {
    expect(ownIndex('root_owner', 'roles')).toBeUndefined();
    expect(ownIndex('root_rolesets_1_name', 'roles')).toBeUndefined();
    expect(ownIndex(undefined, 'roles')).toBeUndefined();
  });
});
