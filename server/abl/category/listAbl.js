const categories = require("../../dao/categories.js");

async function ListAbl(req, res) {
  try {
    res.json({ itemList: categories.list() });
  } catch (e) {
    res.status(500).json({ code: "unexpectedError", message: e.message });
  }
}

module.exports = ListAbl;