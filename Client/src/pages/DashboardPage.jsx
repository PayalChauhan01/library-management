import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import api from "../api/client";

export default function DashboardPage({ role }) {
  const [dashboard, setDashboard] = useState({ cards: [], recentIssues: [] });

  useEffect(() => {
    api.get("/library/dashboard").then((response) => setDashboard(response.data));
  }, []);

  return (
    <AppShell
      title={role === "admin" ? "Admin Home Page" : "User Home Page"}
      subtitle={
        role === "admin"
          ? "Overview of maintenance, reports, and circulation"
          : "Overview of book availability, requests, and issued items"
      }
    >
      <section className="card-grid">
        {dashboard.cards.map((card) => (
          <article key={card.title} className="stat-card">
            <p className="muted">{card.title}</p>
            <h3>{card.value}</h3>
            <span>{card.subtitle}</span>
          </article>
        ))}
      </section>

      <section className="panel">
        <h3>{role === "admin" ? "Admin Home" : "User Home"}</h3>
        <p className="muted">
          {role === "admin"
            ? "This page mirrors the workbook entry screens and acts as the landing page after login."
            : "This page now shows only your own circulation activity, requests, and membership details."}
        </p>
      </section>

      <section className="panel">
        <h3>{role === "admin" ? "Recent Issues" : "My Recent Issues"}</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{role === "admin" ? "User" : "Member"}</th>
                <th>Item</th>
                <th>Serial No</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recentIssues.map((issue) => (
                <tr key={issue._id}>
                  <td>{issue.user?.name}</td>
                  <td>{issue.item?.title}</td>
                  <td>{issue.item?.serialNo}</td>
                  <td>{issue.item?.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}