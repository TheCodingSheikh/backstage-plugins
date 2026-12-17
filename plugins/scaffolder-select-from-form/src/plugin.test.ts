import {
  scaffolderSelectFromFormPlugin,
  SelectFieldFromFormExtension,
} from './plugin';

describe('scaffolder-select-from-form', () => {
  it('should export the plugin and its field', () => {
    expect(scaffolderSelectFromFormPlugin).toBeDefined();
    expect(SelectFieldFromFormExtension).toBeDefined();
  });
});
