const express = require("express");
const router = express.Router();

const GetAbl = require("../abl/category/getAbl");
const ListAbl = require("../abl/category/listAbl");

router.get("/get", GetAbl);
router.get("/list", ListAbl);

module.exports = router;