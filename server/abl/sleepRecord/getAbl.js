const Ajv = require("ajv");
const ajv = new Ajv();

const sleepRecordDao = require("../../dao/sleepRecord-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string", minLength: 1 },
  },
  required: ["id"],
  additionalProperties: false,
};

async function GetAbl(req, res) {
  try {
    // 1) Načtení parametrů (query nebo body)
    const reqParams = req.query?.id ? req.query : req.body;

    // 2) Validace
    const valid = ajv.validate(schema, reqParams);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    // 3) Načtení záznamu
    const sleepRecord = sleepRecordDao.get(reqParams.id);
    if (!sleepRecord) {
      res.status(404).json({
        code: "sleepRecordNotFound",
        message: `Sleep record with id ${reqParams.id} not found`,
      });
      return;
    }

    res.json(sleepRecord);
  } catch (e) {
    res.status(500).json({ code: "unexpectedError", message: e.message });
  }
}

module.exports = GetAbl;
