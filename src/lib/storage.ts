import fs from 'node:fs/promises';
import path from 'node:path';

const dataDirectory = path.join(import.meta.dirname, '..', '..', 'data');
const dataFilePath = path.join(dataDirectory, 'leads.json');

async function saveData(data: StoredLead[]) {
  try {
    await fs.mkdir(dataDirectory, { recursive: true });
    await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

async function loadData(): Promise<StoredLead[]> {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');

    return JSON.parse(data) as StoredLead[];
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      // File doesn't exist, return empty array
      return [];
    }
    console.error('Error loading data:', error);
    return [];
  }
}

export { saveData, loadData };
