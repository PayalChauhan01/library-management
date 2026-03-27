require("dotenv").config();
const connectDb = require("../config/db");
const Membership = require("../models/Membership");
const User = require("../models/User");
const Item = require("../models/Item");
const IssueRequest = require("../models/IssueRequest");
const Issue = require("../models/Issue");
const { ITEM_TYPES, ROLES } = require("../utils/constants");

async function seed() {
  await connectDb();

  await Promise.all([
    Membership.deleteMany({}),
    User.deleteMany({}),
    Item.deleteMany({}),
    IssueRequest.deleteMany({}),
    Issue.deleteMany({}),
  ]);

  const [standard, premium] = await Membership.insertMany([
    {
      code: "MEM-STD",
      name: "Standard Membership",
      maxBooks: 2,
      maxMovies: 1,
      issueDays: 14,
      finePerDay: 10,
      active: true,
    },
    {
      code: "MEM-PRM",
      name: "Premium Membership",
      maxBooks: 5,
      maxMovies: 2,
      issueDays: 21,
      finePerDay: 5,
      active: true,
    },
  ]);

  const admin = await User.create({
    name: "Admin Librarian",
    email: "admin@library.com",
    password: "Admin123!",
    role: ROLES.ADMIN,
    phone: "9000000001",
    status: "active",
    membership: premium._id,
  });

  const user = await User.create({
    name: "Demo Reader",
    email: "user@library.com",
    password: "User123!",
    role: ROLES.USER,
    phone: "9000000002",
    status: "active",
    membership: standard._id,
  });

  const [book1, book2] = await Item.insertMany([
    {
      serialNo: "BK-001",
      title: "Atomic Habits",
      author: "James Clear",
      category: "Self Help",
      type: ITEM_TYPES.BOOK,
      procurementDate: new Date("2025-01-15"),
      cost: 499,
      rackNo: "A1",
      totalCopies: 4,
      availableCopies: 4,
      active: true,
    },
    {
      serialNo: "MV-001",
      title: "The Social Network",
      author: "David Fincher",
      category: "Drama",
      type: ITEM_TYPES.MOVIE,
      procurementDate: new Date("2025-02-10"),
      cost: 299,
      rackNo: "M2",
      totalCopies: 2,
      availableCopies: 2,
      active: true,
    },
  ]);

  await IssueRequest.create({
    item: book1._id,
    user: user._id,
    remarks: "Please approve this issue request.",
  });

  await IssueRequest.create({
    item: book2._id,
    user: admin._id,
    remarks: "Reference copy review.",
  });

  console.log("Seed complete");
  console.log("Admin: admin@library.com / Admin123!");
  console.log("User: user@library.com / User123!");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
