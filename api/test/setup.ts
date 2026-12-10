// SW-ARC-02: the service must work with no outbound network. Any fetch during tests fails loudly.
globalThis.fetch = (() => { throw new Error('Outbound network call attempted'); }) as typeof fetch;
