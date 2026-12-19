/**
 * suenot-activity Worker entry. workerd reads every named export of this module as an
 * entrypoint, so the logic lives in ./snapshot.mjs and only the handlers are exported here.
 */
import { handleFetch, refresh } from './snapshot.mjs';

export default {
  fetch: handleFetch,

  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(refresh(env).then(
      (result) => console.log(JSON.stringify({ event: 'refresh', ...result })),
      (error) => { console.error(JSON.stringify({ event: 'refresh_failed', error: String(error?.message ?? error) })); throw error; },
    ));
  },
};
