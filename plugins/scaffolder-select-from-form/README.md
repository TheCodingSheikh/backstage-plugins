# scaffolder-select-from-form

A Backstage scaffolder field extension that offers, as a dropdown, the entries of a list filled in elsewhere in the same form.

A form that asks for databases and then for accounts no longer makes anyone type a database's name twice: the account picks it from the databases already listed. The list may be on an earlier page, and the dropdown follows it as it changes.

## Install

```bash
yarn add @thecodingsheikh/backstage-plugin-scaffolder-select-from-form
```

Register the extension in your `App.tsx`:

```tsx
import { SelectFieldFromFormExtension } from '@thecodingsheikh/backstage-plugin-scaffolder-select-from-form';

<Route path="/create" element={<ScaffolderPage />}>
  <SelectFieldFromFormExtension />
</Route>
```

As a dynamic plugin:

```yaml
pluginConfig:
  dynamicPlugins:
    frontend:
      thecodingsheikh.backstage-plugin-scaffolder-select-from-form:
        scaffolderFieldExtensions:
          - importName: SelectFieldFromFormExtension
```

## Config

| Field | Required | Description |
|---|---|---|
| `from` | yes | The list in the form whose entries are offered, as a dot path from the top of the form: `databases`, `network.zones` |
| `value` | no | The property of each entry to offer, when the entries are objects: `name`. Leave out for a list of strings |
| `extra` | no | Fixed choices, offered before the form's own |

With `type: string` the field picks one entry; with `type: array` it picks several.

## Examples

### Pick from a list of names

```yaml
parameters:
  - title: Databases and Accounts
    properties:
      databases:
        title: Databases
        type: array
        items:
          type: string
      accounts:
        title: Accounts
        type: array
        items:
          type: object
          properties:
            name:
              title: Name
              type: string
            databases:
              title: Databases
              type: array
              items:
                type: string
              ui:field: SelectFieldFromForm
              ui:options:
                from: databases
```

### Pick from a list of objects, with a fixed choice

```yaml
parameters:
  - title: Roles
    properties:
      roles:
        title: Roles
        type: array
        items:
          type: object
          properties:
            name:
              title: Name
              type: string
  - title: Databases
    properties:
      databases:
        title: Databases
        type: array
        items:
          type: object
          properties:
            name:
              title: Name
              type: string
            owner:
              title: Owner
              type: string
              default: app
              ui:field: SelectFieldFromForm
              ui:options:
                from: roles
                value: name
                extra:
                  - app
```

### Inside the list it reads from

A field inside an entry of the list it reads from leaves that entry out: a role is not offered as a member of itself.

```yaml
roles:
  title: Roles
  type: array
  items:
    type: object
    properties:
      name:
        title: Name
        type: string
      memberOf:
        title: Member of
        type: array
        items:
          type: string
        ui:field: SelectFieldFromForm
        ui:options:
          from: roles
          value: name
```

## What it does not do

- It does not stop the form. An entry that was picked and then renamed or taken off its list stays picked, shown in red as `not in the list any more`: check the answers in a step of the template too.
- It reads the whole form's answers from the form's context, as the scaffolder and [`@thecodingsheikh/backstage-plugin-entity-scaffolder`](https://www.npmjs.com/package/@thecodingsheikh/backstage-plugin-entity-scaffolder) pass them.
