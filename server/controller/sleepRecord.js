const express = require("express");
const router = express.Router();

const CreateAbl = require("../abl/sleepRecord/createAbl");
const GetAbl = require("../abl/sleepRecord/getAbl");
const ListAbl = require("../abl/sleepRecord/listAbl");
const UpdateAbl = require("../abl/sleepRecord/updateAbl");
const DeleteAbl = require("../abl/sleepRecord/deleteAbl");

router.post("/create", CreateAbl);
router.get("/get", GetAbl);
router.get("/list", ListAbl);
router.post("/update", UpdateAbl);
router.post("/delete", DeleteAbl);

module.exports = router;
