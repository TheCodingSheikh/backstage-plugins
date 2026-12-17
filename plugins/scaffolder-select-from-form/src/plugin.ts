import { createPlugin } from '@backstage/core-plugin-api';
import { scaffolderPlugin } from '@backstage/plugin-scaffolder';
import { createScaffolderFieldExtension } from '@backstage/plugin-scaffolder-react';

import { SelectFieldFromForm } from './components/SelectFieldFromForm';
import { SelectFieldFromFormSchema } from './components/SelectFieldFromForm/schema';

export const scaffolderSelectFromFormPlugin = createPlugin({
  id: 'scaffolder-select-from-form',
});

export const SelectFieldFromFormExtension = scaffolderPlugin.provide(
  createScaffolderFieldExtension({
    name: 'SelectFieldFromForm',
    component: SelectFieldFromForm,
    schema: SelectFieldFromFormSchema,
  }),
);
