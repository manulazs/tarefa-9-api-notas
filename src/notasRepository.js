const { mkdir, readFile, writeFile } = require("node:fs/promises");
const path = require("node:path");

const dataDirectory = path.join(__dirname, "..", "data");
const dataFilePath = path.join(dataDirectory, "notas.json");

let writeQueue = Promise.resolve();

async function ensureDataFile() {
  await mkdir(dataDirectory, { recursive: true });

  try {
    await readFile(dataFilePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      await writeFile(dataFilePath, "[]", "utf8");
      return;
    }

    throw error;
  }
}

async function readNotas() {
  await ensureDataFile();

  const content = await readFile(dataFilePath, "utf8");
  const parsed = JSON.parse(content || "[]");

  if (!Array.isArray(parsed)) {
    throw new Error("O arquivo de notas deve conter um array JSON.");
  }

  return parsed;
}

async function saveNotas(notas) {
  await ensureDataFile();

  const writeOperation = writeQueue.catch(() => {}).then(() =>
    writeFile(dataFilePath, JSON.stringify(notas, null, 2), "utf8")
  );

  writeQueue = writeOperation;
  return writeOperation;
}

module.exports = {
  readNotas,
  saveNotas
};
