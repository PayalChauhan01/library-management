const express = require("express");
const {
  getDashboard,
  getAvailableItems,
  getItems,
  createItem,
  updateItem,
  getMemberships,
  createMembership,
  updateMembership,
  getUsers,
  createUser,
  updateUser,
  createRequest,
  getRequests,
  updateRequestStatus,
  createIssue,
  getIssues,
  returnIssue,
  payFine,
  getReports,
} = require("../controllers/libraryController");
const { protect, authorize } = require("../middleware/auth");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect);

router.get("/dashboard", getDashboard);

router.get("/items/available", getAvailableItems);
router.get("/items", getItems);
router.post("/items", authorize(ROLES.ADMIN), createItem);
router.put("/items/:id", authorize(ROLES.ADMIN), updateItem);

router.get("/memberships", getMemberships);
router.post("/memberships", authorize(ROLES.ADMIN), createMembership);
router.put("/memberships/:id", authorize(ROLES.ADMIN), updateMembership);

router.get("/users", authorize(ROLES.ADMIN), getUsers);
router.post("/users", authorize(ROLES.ADMIN), createUser);
router.put("/users/:id", authorize(ROLES.ADMIN), updateUser);

router.get("/issues", getIssues);
router.post("/issues", authorize(ROLES.ADMIN), createIssue);
router.post("/issues/:id/return", authorize(ROLES.ADMIN), returnIssue);
router.post("/issues/:id/pay-fine", authorize(ROLES.ADMIN), payFine);

router.get("/requests", getRequests);
router.post("/requests", createRequest);
router.patch("/requests/:id/status", authorize(ROLES.ADMIN), updateRequestStatus);

router.get("/reports", getReports);

module.exports = router;