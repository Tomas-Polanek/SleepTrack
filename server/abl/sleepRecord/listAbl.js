const Ajv = require("ajv");
const ajv = new Ajv();

const sleepRecordDao = require("../../dao/sleepRecord-dao.js");

const schema = {
  type: "object",
  properties: {
    categoryId: { type: "string", minLength: 1 },
  },
  additionalProperties: false,
};

async function ListAbl(req, res) {
  try {
    // 1) Načtení volitelného filtru (query nebo body)
    const filter = Object.keys(req.query).length ? req.query : req.body || {};

    // 2) Validace
    const valid = ajv.validate(schema, filter);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    // 3) Načtení seznamu
    const sleepRecordList = sleepRecordDao.list(filter);
    res.json({ itemList: sleepRecordList });
  } catch (e) {
    res.status(500).json({ code: "unexpectedError", message: e.message });
  }
}

module.exports = ListAbl;
