const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const ajv = new Ajv();
addFormats(ajv);

const sleepRecordDao = require("../../dao/sleepRecord-dao.js");
const categories = require("../../dao/categories.js");

const schema = {
  type: "object",
  properties: {
    date: { type: "string", format: "date" },
    sleepStartTime: { type: "string", format: "date-time" },
    sleepEndTime: { type: "string", format: "date-time" },
    categoryId: { type: "string", minLength: 1 },
    note: { type: "string" },
  },
  required: ["date", "sleepStartTime", "sleepEndTime", "categoryId"],
  additionalProperties: false,
};

async function CreateAbl(req, res) {
  try {
    const sleepRecord = req.body;

    // 1) Validace struktury vstupu
    const valid = ajv.validate(schema, sleepRecord);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    // 2) Validace casoveho rozsahu - end musi byt po startu
    const start = new Date(sleepRecord.sleepStartTime);
    const end = new Date(sleepRecord.sleepEndTime);
    if (end <= start) {
      res.status(400).json({
        code: "invalidTimeRange",
        message: "sleepEndTime must be after sleepStartTime",
      });
      return;
    }

    // 3) Kontrola existence kategorie (referencni integrita)
    const category = categories.get(sleepRecord.categoryId);
    if (!category) {
      res.status(400).json({
        code: "categoryNotFound",
        message: `Category with id ${sleepRecord.categoryId} not found`,
      });
      return;
    }

    // 4) Automaticky dopocitavame duration v minutach
    sleepRecord.duration = Math.round((end - start) / 60000);

    // 5) Ulozeni
    const created = sleepRecordDao.create(sleepRecord);
    res.json(created);
  } catch (e) {
    res.status(500).json({ code: "unexpectedError", message: e.message });
  }
}

module.exports = CreateAbl;
