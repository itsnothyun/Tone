import * as foley from '@foleyjs/core';
import * as API from './index.js';

const globalApi = {
  ...API,
  version: API.VERSION,
  foley,
  configure: API.configure
};

if (typeof window !== 'undefined') {
  window.ToneIcons = globalApi; // not window.Tone: Tone.js owns that global
  window.Foley = foley;
}

export default globalApi;
