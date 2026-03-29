const Item = require("../models/Item");
const Issue = require("../models/Issue");
const IssueRequest = require("../models/IssueRequest");
const Membership = require("../models/Membership");
const User = require("../models/User");
const {
  ISSUE_STATUS,
  ITEM_TYPES,
  REQUEST_STATUS,
  ROLES,
} = require("../utils/constants");

function markOverdue(issue) {
  if (
    issue.status === ISSUE_STATUS.ACTIVE &&
    issue.dueDate &&
    new Date(issue.dueDate) < new Date()
  ) {
    issue.status = ISSUE_STATUS.OVERDUE;
  }
  return issue;
}

async function getDashboard(req, res) {
  if (req.user.role === ROLES.USER) {
    const [available, myActiveIssues, myOverdueReturns, myRequests] = await Promise.all([
      Item.countDocuments({ active: true, availableCopies: { $gt: 0 } }),
      Issue.countDocuments({
        user: req.user._id,
        status: { $in: [ISSUE_STATUS.ACTIVE, ISSUE_STATUS.OVERDUE] },
      }),
      Issue.countDocuments({
        user: req.user._id,
        status: { $in: [ISSUE_STATUS.ACTIVE, ISSUE_STATUS.OVERDUE] },
        dueDate: { $lt: new Date() },
      }),
      IssueRequest.countDocuments({ user: req.user._id, status: REQUEST_STATUS.PENDING }),
    ]);

    const recentIssues = await Issue.find({ user: req.user._id })
      .populate("item", "title serialNo type")
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    return res.json({
      role: req.user.role,
      cards: [
        {
          title: "My Membership",
          value: req.user.membership?.name || "Not Assigned",
          subtitle: req.user.membership
            ? `${req.user.membership.issueDays} day issue period`
            : "Ask admin to assign one",
        },
        { title: "Book Available", value: available, subtitle: "Ready to request" },
        { title: "My Active Issues", value: myActiveIssues, subtitle: "Currently borrowed" },
        { title: "My Overdue Returns", value: myOverdueReturns, subtitle: "Need to return soon" },
        { title: "My Pending Requests", value: myRequests, subtitle: "Waiting for admin review" },
        {
          title: "Fine Per Day",
          value: req.user.membership?.finePerDay ?? 0,
          subtitle: "Applies when you return late",
        },
      ],
      recentIssues,
    });
  }

  const [items, available, activeIssues, overdueReturns, requests, memberships, users] =
    await Promise.all([
      Item.countDocuments({ active: true }),
      Item.countDocuments({ active: true, availableCopies: { $gt: 0 } }),
      Issue.countDocuments({ status: { $in: [ISSUE_STATUS.ACTIVE, ISSUE_STATUS.OVERDUE] } }),
      Issue.countDocuments({
        status: { $in: [ISSUE_STATUS.ACTIVE, ISSUE_STATUS.OVERDUE] },
        dueDate: { $lt: new Date() },
      }),
      IssueRequest.countDocuments({ status: REQUEST_STATUS.PENDING }),
      Membership.countDocuments({}),
      User.countDocuments({}),
    ]);

  const recentIssues = await Issue.find({})
    .populate("item", "title serialNo type")
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(5);

  return res.json({
    role: req.user.role,
    cards: [
      { title: "Master List of Books/Movies", value: items, subtitle: "Inventory items" },
      { title: "Book Available", value: available, subtitle: "Ready to issue" },
      { title: "Active Issues", value: activeIssues, subtitle: "Current borrow records" },
      { title: "Overdue Returns", value: overdueReturns, subtitle: "Past due date" },
      { title: "Issue Requests", value: requests, subtitle: "Waiting review" },
      { title: "Memberships", value: memberships, subtitle: "Configured plans" },
      { title: "User Management", value: users, subtitle: "Registered users" },
    ],
    recentIssues,
  });
}

async function getAvailableItems(req, res) {
  const { q = "", type = "" } = req.query;
  const filter = { active: true, availableCopies: { $gt: 0 } };

  if (type) {
    filter.type = type;
  }

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { author: { $regex: q, $options: "i" } },
      { category: { $regex: q, $options: "i" } },
      { serialNo: { $regex: q, $options: "i" } },
    ];
  }

  const items = await Item.find(filter).sort({ title: 1 });
  return res.json(items);
}

async function getItems(req, res) {
  const filter = req.query.type ? { type: req.query.type } : {};
  const items = await Item.find(filter).sort({ createdAt: -1 });
  return res.json(items);
}

async function createItem(req, res) {
  const item = await Item.create(req.body);
  return res.status(201).json(item);
}

async function updateItem(req, res) {
  const item = await Item.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  return res.json(item);
}

async function getMemberships(req, res) {
  const memberships = await Membership.find({}).sort({ createdAt: -1 });
  return res.json(memberships);
}

async function createMembership(req, res) {
  const membership = await Membership.create(req.body);
  return res.status(201).json(membership);
}

async function updateMembership(req, res) {
  const membership = await Membership.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  return res.json(membership);
}

async function getUsers(req, res) {
  const users = await User.find({}).populate("membership").select("-password").sort({ createdAt: -1 });
  return res.json(users);
}

async function createUser(req, res) {
  const user = await User.create(req.body);
  const saved = await User.findById(user._id).populate("membership").select("-password");
  return res.status(201).json(saved);
}

async function updateUser(req, res) {
  const payload = { ...req.body };
  if (!payload.password) {
    delete payload.password;
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  Object.assign(user, payload);
  await user.save();

  const saved = await User.findById(user._id).populate("membership").select("-password");
  return res.json(saved);
}

async function createRequest(req, res) {
  const request = await IssueRequest.create({
    item: req.body.itemId,
    user: req.user._id,
    remarks: req.body.remarks,
  });

  const saved = await request.populate([
    { path: "item", select: "title serialNo type" },
    { path: "user", select: "name email" },
  ]);

  return res.status(201).json(saved);
}

async function getRequests(req, res) {
  const filter = req.user.role === ROLES.ADMIN ? {} : { user: req.user._id };
  const requests = await IssueRequest.find(filter)
    .populate("item", "title serialNo type")
    .populate("user", "name email")
    .sort({ requestedDate: -1 });

  return res.json(requests);
}

async function updateRequestStatus(req, res) {
  const { status, remarks } = req.body;

  if (![REQUEST_STATUS.APPROVED, REQUEST_STATUS.REJECTED].includes(status)) {
    return res.status(400).json({ message: "Status must be approved or rejected" });
  }

  const request = await IssueRequest.findById(req.params.id);
  if (!request) {
    return res.status(404).json({ message: "Issue request not found" });
  }

  if (request.status !== REQUEST_STATUS.PENDING) {
    return res.status(400).json({ message: "Only pending requests can be updated" });
  }

  request.status = status;
  if (remarks !== undefined) {
    request.remarks = remarks;
  }
  await request.save();

  const saved = await IssueRequest.findById(request._id)
    .populate("item", "title serialNo type")
    .populate("user", "name email");

  return res.json(saved);
}

async function createIssue(req, res) {
  const item = await Item.findById(req.body.itemId);
  const user = await User.findById(req.body.userId).populate("membership");

  if (!item || item.availableCopies < 1) {
    return res.status(400).json({ message: "Item is not available" });
  }

  if (!user || user.status !== "active" || !user.membership) {
    return res.status(400).json({ message: "User is not eligible for issue" });
  }

  const openIssues = await Issue.countDocuments({
    user: user._id,
    status: { $in: [ISSUE_STATUS.ACTIVE, ISSUE_STATUS.OVERDUE] },
  });

  const limit = item.type === ITEM_TYPES.MOVIE ? user.membership.maxMovies : user.membership.maxBooks;
  if (openIssues >= limit) {
    return res.status(400).json({ message: "Membership issue limit reached" });
  }

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + user.membership.issueDays);

  const issue = await Issue.create({
    item: item._id,
    user: user._id,
    dueDate,
    notes: req.body.notes,
  });

  item.availableCopies -= 1;
  await item.save();

  await IssueRequest.findOneAndUpdate(
    { item: item._id, user: user._id, status: REQUEST_STATUS.PENDING },
    { status: REQUEST_STATUS.APPROVED }
  );

  const saved = await Issue.findById(issue._id)
    .populate("item", "title serialNo type category")
    .populate("user", "name email");

  return res.status(201).json(saved);
}

async function getIssues(req, res) {
  const filter = req.user.role === ROLES.ADMIN ? {} : { user: req.user._id };
  const issues = await Issue.find(filter)
    .populate("item", "title serialNo type category")
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  const normalized = issues.map(markOverdue);
  await Promise.all(
    normalized
      .filter((issue) => issue.isModified && issue.isModified("status"))
      .map((issue) => issue.save())
  );

  return res.json(normalized);
}

async function returnIssue(req, res) {
  const issue = await Issue.findById(req.params.id)
    .populate("item")
    .populate({ path: "user", populate: { path: "membership" } });

  if (!issue) {
    return res.status(404).json({ message: "Issue not found" });
  }

  if (issue.status === ISSUE_STATUS.RETURNED) {
    return res.status(400).json({ message: "Already returned" });
  }

  const actualReturnDate = req.body.returnDate ? new Date(req.body.returnDate) : new Date();
  const lateDays = Math.max(
    0,
    Math.ceil((actualReturnDate.getTime() - new Date(issue.dueDate).getTime()) / 86400000)
  );

  issue.returnDate = actualReturnDate;
  issue.status = ISSUE_STATUS.RETURNED;
  issue.fineAmount = lateDays * (issue.user.membership?.finePerDay || 0);
  await issue.save();

  issue.item.availableCopies += 1;
  await issue.item.save();

  return res.json(issue);
}

async function payFine(req, res) {
  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ message: "Issue not found" });
  }

  issue.finePaid = Math.min(issue.fineAmount, issue.finePaid + Number(req.body.amount || 0));
  await issue.save();
  return res.json(issue);
}

async function getReports(req, res) {
  const [books, movies] = await Promise.all([
    Item.find({ type: ITEM_TYPES.BOOK }).sort({ title: 1 }),
    Item.find({ type: ITEM_TYPES.MOVIE }).sort({ title: 1 }),
  ]);

  const issuesFilter = req.user.role === ROLES.ADMIN ? {} : { user: req.user._id };
  const requestsFilter = req.user.role === ROLES.ADMIN ? {} : { user: req.user._id };

  const [memberships, requests, issues] = await Promise.all([
    req.user.role === ROLES.ADMIN
      ? Membership.find({}).sort({ createdAt: -1 })
      : Membership.find(req.user.membership ? { _id: req.user.membership._id } : {}),
    IssueRequest.find(requestsFilter)
      .populate("item", "title serialNo")
      .populate("user", "name email")
      .sort({ requestedDate: -1 }),
    Issue.find(issuesFilter)
    .populate("item", "title serialNo type")
    .populate("user", "name email")
    .sort({ createdAt: -1 }),
  ]);

  const activeIssues = issues.filter((issue) =>
    [ISSUE_STATUS.ACTIVE, ISSUE_STATUS.OVERDUE].includes(markOverdue(issue).status)
  );
  const overdueReturns = activeIssues.filter((issue) => new Date(issue.dueDate) < new Date());

  return res.json({
    books,
    movies,
    memberships,
    activeIssues,
    overdueReturns,
    requests,
  });
}

module.exports = {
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
};