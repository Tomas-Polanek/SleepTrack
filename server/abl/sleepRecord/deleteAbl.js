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

async function DeleteAbl(req, res) {
  try {
    // 1) Validace
    const reqParams = req.body;

    const valid = ajv.validate(schema, reqParams);
    if (!valid) {
      res.status(400).json({
        code: "dtoInIsNotValid",
        message: "dtoIn is not valid",
        validationError: ajv.errors,
      });
      return;
    }

    // 2) Smazání záznamu
    const removed = sleepRecordDao.remove(reqParams.id);
    if (!removed) {
      res.status(404).json({
        code: "sleepRecordNotFound",
        message: `Sleep record with id ${reqParams.id} not found`,
      });
      return;
    }

    res.json({});
  } catch (e) {
    res.status(500).json({ code: "unexpectedError", message: e.message });
  }
}

module.exports = DeleteAbl;
