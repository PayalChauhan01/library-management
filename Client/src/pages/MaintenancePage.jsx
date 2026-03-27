import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import api from "../api/client";
import { maintenanceSections } from "../data/screenMap";

const defaultMembership = {
  code: "",
  name: "",
  maxBooks: 2,
  maxMovies: 1,
  issueDays: 14,
  finePerDay: 10,
  active: true,
};

const defaultItem = {
  serialNo: "",
  title: "",
  author: "",
  category: "",
  type: "book",
  procurementDate: "",
  cost: 0,
  rackNo: "",
  totalCopies: 1,
  availableCopies: 1,
  active: true,
};

const defaultUser = {
  name: "",
  email: "",
  password: "",
  phone: "",
  role: "user",
  status: "active",
  membership: "",
};

export default function MaintenancePage() {
  const [memberships, setMemberships] = useState([]);
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [membershipForm, setMembershipForm] = useState(defaultMembership);
  const [itemForm, setItemForm] = useState(defaultItem);
  const [userForm, setUserForm] = useState(defaultUser);

  const loadData = async () => {
    const [membershipsRes, itemsRes, usersRes] = await Promise.all([
      api.get("/library/memberships"),
      api.get("/library/items"),
      api.get("/library/users"),
    ]);
    setMemberships(membershipsRes.data);
    setItems(itemsRes.data);
    setUsers(usersRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveMembership = async (event) => {
    event.preventDefault();
    if (membershipForm._id) {
      await api.put(`/library/memberships/${membershipForm._id}`, membershipForm);
    } else {
      await api.post("/library/memberships", membershipForm);
    }
    setMembershipForm(defaultMembership);
    await loadData();
  };

  const saveItem = async (event) => {
    event.preventDefault();
    if (itemForm._id) {
      await api.put(`/library/items/${itemForm._id}`, itemForm);
    } else {
      await api.post("/library/items", itemForm);
    }
    setItemForm(defaultItem);
    await loadData();
  };

  const saveUser = async (event) => {
    event.preventDefault();
    if (userForm._id) {
      await api.put(`/library/users/${userForm._id}`, userForm);
    } else {
      await api.post("/library/users", userForm);
    }
    setUserForm(defaultUser);
    await loadData();
  };

  return (
    <AppShell title="Maintenance" subtitle="Admin-only membership, book, and user management">
      <section className="chip-row">
        {maintenanceSections.map((section) => (
          <span key={section} className="chip">
            {section}
          </span>
        ))}
      </section>

      <section className="split-grid">
        <article className="panel">
          <h3>{membershipForm._id ? "Update Membership" : "Add Membership"}</h3>
          <form className="grid-form" onSubmit={saveMembership}>
            <label>
              Code
              <input value={membershipForm.code} onChange={(e) => setMembershipForm({ ...membershipForm, code: e.target.value })} required />
            </label>
            <label>
              Membership
              <input value={membershipForm.name} onChange={(e) => setMembershipForm({ ...membershipForm, name: e.target.value })} required />
            </label>
            <label>
              Max Books
              <input type="number" value={membershipForm.maxBooks} onChange={(e) => setMembershipForm({ ...membershipForm, maxBooks: Number(e.target.value) })} required />
            </label>
            <label>
              Max Movies
              <input type="number" value={membershipForm.maxMovies} onChange={(e) => setMembershipForm({ ...membershipForm, maxMovies: Number(e.target.value) })} required />
            </label>
            <label>
              Issue Days
              <input type="number" value={membershipForm.issueDays} onChange={(e) => setMembershipForm({ ...membershipForm, issueDays: Number(e.target.value) })} required />
            </label>
            <label>
              Fine Per Day
              <input type="number" value={membershipForm.finePerDay} onChange={(e) => setMembershipForm({ ...membershipForm, finePerDay: Number(e.target.value) })} required />
            </label>
            <button className="primary-btn" type="submit">Save Membership</button>
          </form>
          <ul className="list-block selectable-list">
            {memberships.map((membership) => (
              <li key={membership._id}>
                <button onClick={() => setMembershipForm(membership)}>
                  {membership.code} | {membership.name}
                </button>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <h3>{itemForm._id ? "Update Book" : "Add Book"}</h3>
          <form className="grid-form" onSubmit={saveItem}>
            <label><span>Serial No</span><input value={itemForm.serialNo} onChange={(e) => setItemForm({ ...itemForm, serialNo: e.target.value })} required /></label>
            <label><span>Name of Book / Movie</span><input value={itemForm.title} onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })} required /></label>
            <label><span>Author Name</span><input value={itemForm.author} onChange={(e) => setItemForm({ ...itemForm, author: e.target.value })} /></label>
            <label><span>Category</span><input value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })} /></label>
            <label><span>Type</span><select value={itemForm.type} onChange={(e) => setItemForm({ ...itemForm, type: e.target.value })}><option value="book">Book</option><option value="movie">Movie</option></select></label>
            <label><span>Procurement Date</span><input type="date" value={itemForm.procurementDate?.slice?.(0, 10) || itemForm.procurementDate} onChange={(e) => setItemForm({ ...itemForm, procurementDate: e.target.value })} /></label>
            <label><span>Cost</span><input type="number" value={itemForm.cost} onChange={(e) => setItemForm({ ...itemForm, cost: Number(e.target.value) })} /></label>
            <label><span>Rack No</span><input value={itemForm.rackNo} onChange={(e) => setItemForm({ ...itemForm, rackNo: e.target.value })} /></label>
            <label><span>Total Copies</span><input type="number" value={itemForm.totalCopies} onChange={(e) => setItemForm({ ...itemForm, totalCopies: Number(e.target.value) })} /></label>
            <label><span>Available Copies</span><input type="number" value={itemForm.availableCopies} onChange={(e) => setItemForm({ ...itemForm, availableCopies: Number(e.target.value) })} /></label>
            <button className="primary-btn" type="submit">Save Item</button>
          </form>
          <ul className="list-block selectable-list">
            {items.map((item) => (
              <li key={item._id}>
                <button onClick={() => setItemForm({ ...item, procurementDate: item.procurementDate?.slice(0, 10) })}>
                  {item.serialNo} | {item.title}
                </button>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel full-width">
          <h3>User Management</h3>
          <form className="grid-form" onSubmit={saveUser}>
            <label><span>Name</span><input value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} required /></label>
            <label><span>Email</span><input type="email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} required /></label>
            <label><span>Password</span><input type="password" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} placeholder={userForm._id ? "Leave blank to keep current password" : ""} /></label>
            <label><span>Phone</span><input value={userForm.phone} onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} /></label>
            <label><span>Role</span><select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}><option value="user">User</option><option value="admin">Admin</option></select></label>
            <label><span>Status</span><select value={userForm.status} onChange={(e) => setUserForm({ ...userForm, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
            <label><span>Membership</span><select value={userForm.membership} onChange={(e) => setUserForm({ ...userForm, membership: e.target.value })}><option value="">Select membership</option>{memberships.map((membership) => <option key={membership._id} value={membership._id}>{membership.name}</option>)}</select></label>
            <button className="primary-btn" type="submit">Save User</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Membership</th>
                </tr>
              </thead>
              <tbody>
                {users.map((entry) => (
                  <tr key={entry._id} onClick={() => setUserForm({ ...entry, password: "", membership: entry.membership?._id || "" })}>
                    <td>{entry.name}</td>
                    <td>{entry.email}</td>
                    <td>{entry.role}</td>
                    <td>{entry.status}</td>
                    <td>{entry.membership?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </AppShell>
  );
}
