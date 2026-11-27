export type ContentDefinition = {
  key: string;
  group: string;
  label: string;
  defaultValue: string;
  kind?: 'text' | 'image' | 'url';
  multiline?: boolean;
  maxLength?: number;
  allowEmpty?: boolean;
};

export type SiteContent = {
  schemaVersion: 1;
  revision: number;
  values: Record<string, string>;
};

export type ContentParams = Record<string, string | number>;
