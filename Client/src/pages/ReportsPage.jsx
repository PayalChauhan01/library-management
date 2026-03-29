import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { reportSections } from "../data/screenMap";

export default function ReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState({
    books: [],
    movies: [],
    memberships: [],
    activeIssues: [],
    overdueReturns: [],
    requests: [],
  });

  useEffect(() => {
    api.get("/library/reports").then((response) => setReports(response.data));
  }, []);

  return (
    <AppShell
      title="Reports"
      subtitle={
        user?.role === "admin"
          ? "Master lists, memberships, active issues, and overdues"
          : "Catalog plus your membership, issues, overdue items, and requests"
      }
    >
      <section className="chip-row">
        {reportSections.map((section) => (
          <span key={section} className="chip">
            {section}
          </span>
        ))}
      </section>

      <section className="split-grid">
        <article className="panel">
          <h3>Master List of Books</h3>
          <ul className="list-block">
            {reports.books.map((entry) => (
              <li key={entry._id}>
                {entry.serialNo} | {entry.title} | {entry.author} | {entry.category}
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <h3>Master List of Movies</h3>
          <ul className="list-block">
            {reports.movies.map((entry) => (
              <li key={entry._id}>
                {entry.serialNo} | {entry.title} | {entry.author} | {entry.category}
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <h3>{user?.role === "admin" ? "Master List of Memberships" : "My Membership"}</h3>
          <ul className="list-block">
            {reports.memberships.map((entry) => (
              <li key={entry._id}>
                {entry.code} | {entry.name} | {entry.issueDays} days | fine {entry.finePerDay}
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <h3>{user?.role === "admin" ? "Active Issues" : "My Active Issues"}</h3>
          <ul className="list-block">
            {reports.activeIssues.map((entry) => (
              <li key={entry._id}>
                {entry.user?.name} | {entry.item?.title} | due {new Date(entry.dueDate).toLocaleDateString()}
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <h3>{user?.role === "admin" ? "Overdue Returns" : "My Overdue Returns"}</h3>
          <ul className="list-block">
            {reports.overdueReturns.map((entry) => (
              <li key={entry._id}>
                {entry.user?.name} | {entry.item?.title} | due {new Date(entry.dueDate).toLocaleDateString()}
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <h3>{user?.role === "admin" ? "Issue Requests" : "My Issue Requests"}</h3>
          <ul className="list-block">
            {reports.requests.map((entry) => (
              <li key={entry._id}>
                {entry.user?.name} | {entry.item?.title} | {entry.status}
              </li>
            ))}
          </ul>
        </article>
      </section>
    </AppShell>
  );
}