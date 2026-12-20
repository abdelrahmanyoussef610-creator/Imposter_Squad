/* Route file: /dev/coins lives on the same gated code as /dev/status.
   Pages maps functions/dev/coins.js to /dev/coins, and functions/dev/status.js to
   /dev/status, so the POST handler needs its own module to be reachable. */
export { onRequestPost, onRequestOptions } from './status.js';
