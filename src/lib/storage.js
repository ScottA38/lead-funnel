const fs = require('fs').promises;
const path = require('path');

const dataDirectory = path.join(__dirname, '..', '..', 'data');
const dataFilePath = path.join(dataDirectory, 'leads.json');

async function saveData(data) {
  try {
    await fs.mkdir(dataDirectory, { recursive: true });
    await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

async function loadData() {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // File doesn't exist, return empty array
      return [];
    }
    console.error('Error loading data:', error);
    return [];
  }
}

module.exports = { saveData, loadData };
