const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const sleepRecordFolderPath = path.join(
  __dirname,
  "storage",
  "sleepRecordList"
);

// Nacte jeden zaznam spanku podle ID. Vraci null, pokud neexistuje.
function get(sleepRecordId) {
  try {
    const filePath = path.join(sleepRecordFolderPath, `${sleepRecordId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadSleepRecord", message: error.message };
  }
}

// Vytvori novy zaznam spanku a ulozi ho jako JSON soubor.
function create(sleepRecord) {
  try {
    sleepRecord.id = crypto.randomBytes(16).toString("hex");
    const filePath = path.join(
      sleepRecordFolderPath,
      `${sleepRecord.id}.json`
    );
    const fileData = JSON.stringify(sleepRecord);
    fs.writeFileSync(filePath, fileData, "utf8");
    return sleepRecord;
  } catch (error) {
    throw { code: "failedToCreateSleepRecord", message: error.message };
  }
}

// Aktualizuje zaznam spanku. Vraci null pokud zaznam neexistuje.
function update(sleepRecord) {
  try {
    const currentSleepRecord = get(sleepRecord.id);
    if (!currentSleepRecord) return null;

    const newSleepRecord = { ...currentSleepRecord, ...sleepRecord };
    const filePath = path.join(
      sleepRecordFolderPath,
      `${sleepRecord.id}.json`
    );
    const fileData = JSON.stringify(newSleepRecord);
    fs.writeFileSync(filePath, fileData, "utf8");
    return newSleepRecord;
  } catch (error) {
    throw { code: "failedToUpdateSleepRecord", message: error.message };
  }
}

// Smaze soubor se zaznamem. Vraci null pokud zaznam neexistuje.
function remove(sleepRecordId) {
  try {
    const filePath = path.join(sleepRecordFolderPath, `${sleepRecordId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToRemoveSleepRecord", message: error.message };
  }
}

// Vraci seznam vsech zaznamu spanku, serazeny od nejnovejsiho.
// Volitelne lze filtrovat podle categoryId.
function list(filter = {}) {
  try {
    const files = fs
      .readdirSync(sleepRecordFolderPath)
      .filter((file) => file.endsWith(".json"));
    let sleepRecordList = files.map((file) => {
      const fileData = fs.readFileSync(
        path.join(sleepRecordFolderPath, file),
        "utf8"
      );
      return JSON.parse(fileData);
    });

    if (filter.categoryId) {
      sleepRecordList = sleepRecordList.filter(
        (item) => item.categoryId === filter.categoryId
      );
    }

    sleepRecordList.sort((a, b) => new Date(b.date) - new Date(a.date));
    return sleepRecordList;
  } catch (error) {
    throw { code: "failedToListSleepRecords", message: error.message };
  }
}

module.exports = {
  get,
  create,
  update,
  remove,
  list,
};
