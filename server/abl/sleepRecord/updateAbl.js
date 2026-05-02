const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const ajv = new Ajv();
addFormats(ajv);

const sleepRecordDao = require("../../dao/sleepRecord-dao.js");
const categories = require("../../dao/categories.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string", minLength: 1 },
    date: { type: "string", format: "date" },
    sleepStartTime: { type: "string", format: "date-time" },
    sleepEndTime: { type: "string", format: "date-time" },
    categoryId: { type: "string", minLength: 1 },
    note: { type: "string" },
  },
  required: ["id"],
  additionalProperties: false,
};

async function UpdateAbl(req, res) {
  try {
    const sleepRecord = req.body;

    // 1) Validace
    const valid = ajv.validate(schema, sleepRecord);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    // 2) Existuje upravovany zaznam?
    const current = sleepRecordDao.get(sleepRecord.id);
    if (!current) {
      res.status(404).json({
        code: "sleepRecordNotFound",
        message: `Sleep record with id ${sleepRecord.id} not found`,
      });
      return;
    }

    // 3) Pokud se meni kategorie, overit ze existuje
    if (sleepRecord.categoryId && sleepRecord.categoryId !== current.categoryId) {
      const category = categories.get(sleepRecord.categoryId);
      if (!category) {
        res.status(400).json({
          code: "categoryNotFound",
          message: `Category with id ${sleepRecord.categoryId} not found`,
        });
        return;
      }
    }

    // 4) Pokud se meni nektery z casu, overit rozsah a prepocitat duration
    const newStart = sleepRecord.sleepStartTime || current.sleepStartTime;
    const newEnd = sleepRecord.sleepEndTime || current.sleepEndTime;
    if (sleepRecord.sleepStartTime || sleepRecord.sleepEndTime) {
      const start = new Date(newStart);
      const end = new Date(newEnd);
      if (end <= start) {
        res.status(400).json({
          code: "invalidTimeRange",
          message: "sleepEndTime must be after sleepStartTime",
        });
        return;
      }
      sleepRecord.duration = Math.round((end - start) / 60000);
    }

    // 5) Ulozeni
    const updated = sleepRecordDao.update(sleepRecord);
    res.json(updated);
  } catch (e) {
    res.status(500).json({ code: "unexpectedError", message: e.message });
  }
}

module.exports = UpdateAbl;
