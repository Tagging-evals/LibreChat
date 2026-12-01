/** The Pendo agent, stubbed by the install snippet in `client/index.html`. */
type PendoValue = string | number | boolean | null | undefined;

interface PendoEntity {
  id: string;
  [key: string]: PendoValue;
}

/** Location API transform; `data` receives the attribute's current value and the URL. */
interface PendoTransform {
  attr: 'search' | 'hash' | 'pathname' | 'hostname' | 'href' | 'protocol';
  action: 'AllowOnlyKeys' | 'ExcludeKeys' | 'AddTo' | 'Replace' | 'Clear' | 'ForceSecure';
  data?: string | string[] | ((value: string, url: URL) => string | string[]);
}

interface PendoOptions {
  visitor: PendoEntity;
  account?: PendoEntity;
  location?: { transforms: PendoTransform[] };
}

interface Pendo {
  initialize: (options: PendoOptions) => void;
  identify: (options: PendoOptions) => void;
  /** Not stubbed by the snippet, so it exists only once the agent has loaded. */
  clearSession?: () => void;
}

// eslint-disable-next-line no-var
declare var pendo: Pendo | undefined;
