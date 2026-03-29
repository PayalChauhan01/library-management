import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { transactionSections } from "../data/screenMap";

const initialIssueForm = { itemId: "", userId: "", notes: "" };

export default function TransactionsPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [availableItems, setAvailableItems] = useState([]);
  const [issues, setIssues] = useState([]);
  const [requests, setRequests] = useState([]);
  const [members, setMembers] = useState([]);
  const [issueForm, setIssueForm] = useState(initialIssueForm);
  const [fineAmount, setFineAmount] = useState({});

  const loadData = async (searchTerm = query) => {
    const [itemsRes, issuesRes, requestsRes] = await Promise.all([
      api.get(`/library/items/available?q=${encodeURIComponent(searchTerm)}`),
      api.get("/library/issues"),
      api.get("/library/requests"),
    ]);

    setAvailableItems(itemsRes.data);
    setIssues(issuesRes.data);
    setRequests(requestsRes.data);

    if (user.role === "admin") {
      const usersRes = await api.get("/library/users");
      setMembers(usersRes.data.filter((entry) => entry.role === "user"));
    }
  };

  useEffect(() => {
    loadData("");
  }, []);

  const openIssues = useMemo(
    () => issues.filter((issue) => issue.status !== "returned"),
    [issues]
  );

  const handleSearch = async (event) => {
    event.preventDefault();
    await loadData(query);
  };

  const handleRequest = async (itemId) => {
    await api.post("/library/requests", {
      itemId,
      remarks: "Request created from Search Results",
    });
    await loadData(query);
  };

  const handleIssue = async (event) => {
    event.preventDefault();
    await api.post("/library/issues", issueForm);
    setIssueForm(initialIssueForm);
    await loadData(query);
  };

  const handleRequestDecision = async (requestId, status) => {
    await api.patch(`/library/requests/${requestId}/status`, {
      status,
      remarks:
        status === "approved"
          ? "Approved by admin"
          : "Rejected by admin",
    });
    await loadData(query);
  };

  const handleReturn = async (issueId) => {
    await api.post(`/library/issues/${issueId}/return`, {});
    await loadData(query);
  };

  const handlePayFine = async (issueId) => {
    await api.post(`/library/issues/${issueId}/pay-fine`, {
      amount: Number(fineAmount[issueId] || 0),
    });
    await loadData(query);
  };

  return (
    <AppShell title="Transactions" subtitle="Availability, issue, return, and fine management">
      <section className="chip-row">
        {transactionSections.map((section) => (
          <span key={section} className="chip">
            {section}
          </span>
        ))}
      </section>

      <section className="panel">
        <div className="panel-title-row">
          <h3>Book Available / Search Results</h3>
          <span className="badge">{availableItems.length} matches</span>
        </div>
        <form className="inline-form" onSubmit={handleSearch}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, author, serial number, category"
          />
          <button className="primary-btn" type="submit">
            Search Results
          </button>
        </form>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Serial No</th>
                <th>Name</th>
                <th>Author</th>
                <th>Category</th>
                <th>Type</th>
                <th>Available</th>
                <th>Issue Request</th>
              </tr>
            </thead>
            <tbody>
              {availableItems.map((item) => (
                <tr key={item._id}>
                  <td>{item.serialNo}</td>
                  <td>{item.title}</td>
                  <td>{item.author}</td>
                  <td>{item.category}</td>
                  <td>{item.type}</td>
                  <td>{item.availableCopies}</td>
                  <td>
                    <button className="secondary-btn" onClick={() => handleRequest(item._id)}>
                      Request
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {user.role === "admin" ? (
        <section className="panel">
          <h3>Book Issue</h3>
          <form className="grid-form" onSubmit={handleIssue}>
            <label>
              Item
              <select
                value={issueForm.itemId}
                onChange={(e) => setIssueForm({ ...issueForm, itemId: e.target.value })}
                required
              >
                <option value="">Select item</option>
                {availableItems.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title} ({item.serialNo})
                  </option>
                ))}
              </select>
            </label>
            <label>
              User
              <select
                value={issueForm.userId}
                onChange={(e) => setIssueForm({ ...issueForm, userId: e.target.value })}
                required
              >
                <option value="">Select member</option>
                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
            </label>
            <label className="full-span">
              Notes
              <textarea
                rows="3"
                value={issueForm.notes}
                onChange={(e) => setIssueForm({ ...issueForm, notes: e.target.value })}
              />
            </label>
            <button className="primary-btn" type="submit">
              Book Issue
            </button>
          </form>
        </section>
      ) : null}

      <section className="panel">
        <h3>Return Book / Pay Fine</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Item</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Fine</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {openIssues.map((issue) => (
                <tr key={issue._id}>
                  <td>{issue.user?.name}</td>
                  <td>{issue.item?.title}</td>
                  <td>{new Date(issue.issueDate).toLocaleDateString()}</td>
                  <td>{new Date(issue.dueDate).toLocaleDateString()}</td>
                  <td>{issue.status}</td>
                  <td>
                    {issue.finePaid}/{issue.fineAmount}
                  </td>
                  <td>
                    {user.role === "admin" ? (
                      <div className="action-row">
                        <button className="secondary-btn" onClick={() => handleReturn(issue._id)}>
                          Return Book
                        </button>
                        <input
                          className="mini-input"
                          type="number"
                          min="0"
                          placeholder="Pay Fine"
                          value={fineAmount[issue._id] || ""}
                          onChange={(e) =>
                            setFineAmount({ ...fineAmount, [issue._id]: e.target.value })
                          }
                        />
                        <button className="secondary-btn" onClick={() => handlePayFine(issue._id)}>
                          Pay Fine
                        </button>
                      </div>
                    ) : (
                      <span className="muted">Admin action</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-title-row">
          <h3>Issue Requests</h3>
          {user.role === "admin" ? (
            <span className="muted small">
              Approve or reject requests here. Use Book Issue to actually lend the item.
            </span>
          ) : null}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Requested Date</th>
                <th>User</th>
                <th>Item</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request._id}>
                  <td>{new Date(request.requestedDate).toLocaleDateString()}</td>
                  <td>{request.user?.name}</td>
                  <td>{request.item?.title}</td>
                  <td>{request.status}</td>
                  <td>{request.remarks}</td>
                  <td>
                    {user.role === "admin" ? (
                      request.status === "pending" ? (
                        <div className="action-row">
                          <button
                            className="secondary-btn"
                            onClick={() => handleRequestDecision(request._id, "approved")}
                          >
                            Approve
                          </button>
                          <button
                            className="secondary-btn danger-btn"
                            onClick={() => handleRequestDecision(request._id, "rejected")}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="muted">Completed</span>
                      )
                    ) : (
                      <span className="muted">View only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}