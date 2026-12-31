import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface Link {
  id?: number;
  url: string;
  title: string;
  createdAt: number;
}

interface LinkDB extends DBSchema {
  links: {
    key: number;
    value: Link;
    indexes: { 'by-date': number };
  };
}

const DB_NAME = 'linkvault-db';
const STORE_NAME = 'links';

let dbPromise: Promise<IDBPDatabase<LinkDB>>;

export const initDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<LinkDB>(DB_NAME, 1, {
      upgrade(db) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('by-date', 'createdAt');
      },
    });
  }
  return dbPromise;
};

export const addLink = async (url: string, title: string) => {
  const db = await initDB();
  return db.add(STORE_NAME, {
    url,
    title,
    createdAt: Date.now(),
  });
};

export const getLinks = async () => {
  const db = await initDB();
  return db.getAllFromIndex(STORE_NAME, 'by-date');
};

export const deleteLink = async (id: number) => {
  const db = await initDB();
  return db.delete(STORE_NAME, id);
};

export const updateLink = async (id: number, url: string, title: string) => {
  const db = await initDB();
  const existing = await db.get(STORE_NAME, id);
  if (!existing) return;
  return db.put(STORE_NAME, {
    ...existing,
    url,
    title,
  });
};
