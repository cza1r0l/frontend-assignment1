import { resetDb } from '@/core/api/mockDb';
import { setNetworkConditions } from '@/core/api/httpClient';
import { tokenStore } from '@/core/api/tokenStore';
import { makeStore } from '@/app/store';
import { DEMO_CREDENTIALS } from '@/core/config';
import { login } from '@/features/auth';

/** Fresh store + fresh mock database + zero latency, already logged in. */
export async function freshLoggedInStore() {
  tokenStore.clear();
  resetDb();
  setNetworkConditions({ latencyMs: 0, failureRate: 0 });
  const store = makeStore();
  await store.dispatch(login({ ...DEMO_CREDENTIALS }));
  return store;
}
