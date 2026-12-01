// Share links carry what the next person needs (a first name, a line a friend wrote) after
// the "#" in the address. A browser never sends that part to a server, so nothing in it
// reaches the hosting company or its logs. An earlier version put the same details after
// a "?", which is sent with every request.
//
// The live service should go further and send one random code, with the details held on
// the server and shown only to the person entitled to see them.
import { useEffect, useState } from 'react';

import { PROTOTYPE_URL } from '../../config';

type Data = Record<string, string | undefined>;

function encode(data: Data): string {
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(data)) if (v) clean[k] = v;
  const json = JSON.stringify(clean);
  try {
    return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return encodeURIComponent(json);
  }
}

function decode(text: string): Data {
  try {
    const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(b64)))) as Data;
  } catch {
    try {
      return JSON.parse(decodeURIComponent(text)) as Data;
    } catch {
      return {};
    }
  }
}

/** A link to a prototype screen, with its details after the "#". */
export function linkTo(path: string, data: Data): string {
  if (!PROTOTYPE_URL) return '(link to the prototype)';
  return `${PROTOTYPE_URL}${path}#i=${encode(data)}`;
}

function readHash(): Data {
  if (typeof window === 'undefined' || !window.location?.hash) return {};
  const m = window.location.hash.match(/[#&]i=([^&]+)/);
  return m ? decode(m[1]) : {};
}

/** The details a link carried. Links sent before this change used "?" and still open. */
export function useLinkData<T extends Data>(query: T): T {
  const [fromHash] = useState(readHash);
  // Opening a second link to the same screen only changes the part after the "#", which
  // does not reload the page. Reload so the screen starts again with the new details.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.addEventListener) return;
    const onChange = () => window.location.reload();
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return { ...query, ...fromHash } as T;
}
