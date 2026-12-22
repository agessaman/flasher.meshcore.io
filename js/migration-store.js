const STORE = 'migrations';

function transaction(mode, operation) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('meshcore-flasher', 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction(STORE, mode, { durability: 'strict' });
        const request = operation(tx.objectStore(STORE));
        // A request can succeed before its transaction commits to disk.
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error ?? new Error('Browser storage transaction aborted.'));
      }
      catch(e) {
        reject(e);
      }
      finally {
        db.close();
      }
    };
  });
}

export const pendingMigrations = {
  get: mac => transaction('readonly', store => store.get(mac)),
  set: (mac, record) => transaction('readwrite', store => store.put(record, mac)),
  delete: mac => transaction('readwrite', store => store.delete(mac)),
};
