
import { useState, useEffect } from "react";
import {
  LayoutDashboard, Users, Building2, Workflow, Layers,
  ClipboardList, CalendarCheck, CalendarDays, Calendar,
  Search, Bell, Menu, ChevronDown, Plus, ArrowUpRight,
  UserCheck, Clock, BriefcaseBusiness, X, Pencil, RefreshCw
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const navigation = [
  { title: "MAIN MENU" },
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Employees", icon: Users },
  { name: "Brands", icon: Building2 },
  { name: "Processes", icon: Workflow },
  { name: "Pods", icon: Layers },
  { title: "ROSTER MANAGEMENT" },
  { name: "Assignments", icon: ClipboardList },
  { name: "Rosters", icon: CalendarDays },
  { name: "Calendar", icon: CalendarDays },
  { name: "Roster Entries", icon: CalendarCheck },
  { name: "Availability", icon: CalendarCheck },
  { name: "Leaves", icon: CalendarDays },
  { name: "Holidays", icon: Calendar },
];

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [brands, setBrands] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [employeeForm, setEmployeeForm] = useState({
    employee_code: "",
    full_name: "",
    email: "",
    phone: "",
    role: "employee"
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [
        employeeResponse,
        brandResponse,
        assignmentResponse
      ] = await Promise.all([
        fetch(`${API_URL}/employees/`),
        fetch(`${API_URL}/brands/`),
        fetch(`${API_URL}/assignments/`)
      ]);

      if (
        !employeeResponse.ok ||
        !brandResponse.ok ||
        !assignmentResponse.ok
      ) {
        throw new Error("Unable to load dashboard data.");
      }

      const employeeData = await employeeResponse.json();
      const brandData = await brandResponse.json();
      const assignmentData = await assignmentResponse.json();

      setEmployees(employeeData);
      setBrands(brandData);
      setAssignments(assignmentData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setFormMessage("");

    try {
      const response = await fetch(`${API_URL}/employees/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...employeeForm,
          phone: employeeForm.phone.trim() || null
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : JSON.stringify(result.detail || result)
        );
      }

      setEmployees((previous) => [...previous, result]);

      setEmployeeForm({
        employee_code: "",
        full_name: "",
        email: "",
        phone: "",
        role: "employee"
      });

      setShowEmployeeForm(false);
      setMessageType("success");
      setFormMessage("Employee added successfully!");

    } catch (err) {
      setMessageType("error");
      setFormMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const activeCount = employees.filter(
    (employee) => employee.is_active
  ).length;

  const activeAssignments = assignments.filter(
    (assignment) => assignment.is_active
  ).length;

  const stats = [
    {
      label: "Total Employees",
      value: employees.length,
      change: "Registered employees",
      icon: Users
    },
    {
      label: "Active Employees",
      value: activeCount,
      change: "Currently active",
      icon: UserCheck
    },
    {
      label: "Total Brands",
      value: brands.length,
      change: "Configured brands",
      icon: Building2
    },
    {
      label: "Total Assignments",
      value: activeAssignments,
      change: "Active roster assignments",
      icon: ClipboardList
    }
  ];

  return (
    <>
      <div className="welcome-section">
        <div>
          <h2>Welcome back, Admin! 👋</h2>
          <p>Here's what's happening with your workforce today.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            setFormMessage("");
            setShowEmployeeForm(true);
          }}
        >
          <Plus size={17} /> Add Employee
        </button>
      </div>

      {formMessage && (
        <p
          style={{
            color: messageType === "success" ? "green" : "red",
            marginBottom: "15px"
          }}
        >
          {formMessage}
        </p>
      )}

      {/* ADD EMPLOYEE POPUP */}

      {showEmployeeForm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px"
          }}
        >
          <div
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: "500px",
              padding: "28px",
              borderRadius: "14px",
              boxShadow: "0 15px 50px rgba(0,0,0,0.2)",
              maxHeight: "90vh",
              overflowY: "auto"
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px"
              }}
            >
              <div>
                <h2 style={{ margin: 0 }}>Add New Employee</h2>
                <p style={{ color: "#8b93a1", marginTop: "6px" }}>
                  Enter employee information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEmployeeForm(false)}
                style={{
                  border: "none",
                  background: "#f1f2f6",
                  padding: "9px",
                  borderRadius: "8px",
                  cursor: "pointer"
                }}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleEmployeeSubmit}>
              <div style={{ marginBottom: "15px" }}>
                <label>Employee Code *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={30}
                  placeholder="Example: EMP003"
                  value={employeeForm.employee_code}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      employee_code: e.target.value
                    })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  placeholder="Enter full name"
                  value={employeeForm.full_name}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      full_name: e.target.value
                    })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="employee@example.com"
                  value={employeeForm.email}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      email: e.target.value
                    })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Phone Number</label>
                <input
                  type="text"
                  maxLength={20}
                  placeholder="Enter phone number"
                  value={employeeForm.phone}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      phone: e.target.value
                    })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "22px" }}>
                <label>Employee Role</label>
                <select
                  value={employeeForm.role}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      role: e.target.value
                    })
                  }
                  style={formInputStyle}
                >
                  <option value="employee">Employee</option>
                  <option value="team_lead">Team Lead</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                  style={{ flex: 1, justifyContent: "center" }}
                >
                  {saving ? "Saving..." : "Save Employee"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowEmployeeForm(false)}
                  disabled={saving}
                  style={{
                    padding: "12px 18px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    background: "#fff",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.label}>
              <div className="stat-top">
                <span>{item.label}</span>
                <div className="stat-icon">
                  <Icon size={21} />
                </div>
              </div>
              <h2>{item.value}</h2>
              <p>{item.change}</p>
            </div>
          );
        })}
      </div>

      {loading && <p>Loading dashboard data...</p>}

      {error && (
        <p style={{ color: "red" }}>
          Error: {error}
        </p>
      )}

      {!loading && !error && (
        <div className="content-grid">
          <section className="panel employee-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Employees</h3>
                <p>Live employee records from PostgreSQL</p>
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>EMPLOYEE CODE</th>
                    <th>EMPLOYEE</th>
                    <th>EMAIL</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.employee_code}</td>
                      <td>
                        <strong>{employee.full_name}</strong>
                      </td>
                      <td>{employee.email}</td>
                      <td>{employee.role}</td>
                      <td>
                        <span
                          className={`status ${
                            employee.is_active ? "active" : "inactive"
                          }`}
                        >
                          {employee.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {employees.length === 0 && (
                <p>No employees found.</p>
              )}
            </div>
          </section>

          <section className="panel quick-panel">
            <div className="panel-heading">
              <div>
                <h3>Quick Overview</h3>
                <p>Roster management</p>
              </div>
            </div>

            <div className="quick-item">
              <div className="quick-icon purple">
                <BriefcaseBusiness size={19} />
              </div>
              <div>
                <strong>Brand Processes</strong>
                <p>Manage brand workflows</p>
              </div>
              <ArrowUpRight size={17} />
            </div>

            <div className="quick-item">
              <div className="quick-icon blue">
                <Clock size={19} />
              </div>
              <div>
                <strong>Employee Availability</strong>
                <p>Check employee schedules</p>
              </div>
              <ArrowUpRight size={17} />
            </div>

            <div className="quick-item">
              <div className="quick-icon orange">
                <CalendarDays size={19} />
              </div>
              <div>
                <strong>Leave Management</strong>
                <p>Review leave requests</p>
              </div>
              <ArrowUpRight size={17} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}

const formInputStyle = {
  width: "100%",
  padding: "12px",
  marginTop: "7px",
  border: "1px solid #dfe3eb",
  borderRadius: "8px",
  fontSize: "14px",
  boxSizing: "border-box",
  outline: "none"
};


function RosterManagementPage() {
  const [rosters, setRosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadRosters = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/rosters/`);
      if (!response.ok) {
        throw new Error("Unable to load rosters. Please check the backend server.");
      }

      const data = await response.json();
      setRosters(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRosters();
  }, []);

  const monthName = (month) =>
    new Date(2000, Number(month) - 1, 1).toLocaleString("en-IN", {
      month: "long"
    });

  // Parse date-only values as local dates to avoid timezone shifts.
  const formatDate = (value) => {
    if (!value) return "-";
    const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
    if (!year || !month || !day) return value;
    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatDateTime = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "-"
      : date.toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
  };

  const statusStyle = (status) => {
    const normalized = String(status || "draft").toLowerCase();
    if (normalized === "published" || normalized === "active") {
      return { background: "#e8f7ef", color: "#16834f" };
    }
    if (normalized === "completed" || normalized === "approved") {
      return { background: "#eaf2ff", color: "#3268c5" };
    }
    if (normalized === "cancelled" || normalized === "rejected") {
      return { background: "#fff0f0", color: "#c43d3d" };
    }
    return { background: "#fff5df", color: "#a66a08" };
  };

  const draftCount = rosters.filter(
    (roster) => String(roster.status).toLowerCase() === "draft"
  ).length;
  const publishedCount = rosters.filter(
    (roster) => ["published", "active"].includes(String(roster.status).toLowerCase())
  ).length;

  return (
    <section className="panel employee-panel" style={{ padding: "26px 28px" }}>
      <div
        className="panel-heading"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "22px"
        }}
      >
        <div>
          <h3 style={{ marginBottom: "6px" }}>Roster Management</h3>
          <p>Plan and monitor monthly workforce rosters</p>
        </div>

        <button
          type="button"
          onClick={loadRosters}
          disabled={loading}
          className="primary-btn"
          style={{ padding: "11px 17px", opacity: loading ? 0.7 : 1 }}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "14px",
          marginBottom: "24px"
        }}
      >
        {[
          { label: "Total Rosters", value: rosters.length, color: "#6555df" },
          { label: "Draft Rosters", value: draftCount, color: "#a66a08" },
          { label: "Published Rosters", value: publishedCount, color: "#16834f" }
        ].map((item) => (
          <div
            key={item.label}
            style={{
              padding: "17px 19px",
              border: "1px solid #edf0f5",
              borderRadius: "12px",
              background: "#fff"
            }}
          >
            <p style={{ margin: 0, color: "#8991a0", fontSize: "13px" }}>
              {item.label}
            </p>
            <h2 style={{ margin: "8px 0 0", color: item.color, fontSize: "27px" }}>
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: "13px 15px",
            marginBottom: "18px",
            borderRadius: "9px",
            color: "#b42318",
            background: "#fff0ef"
          }}
        >
          {error}
        </div>
      )}

      {loading && <p>Loading rosters...</p>}

      {!loading && !error && rosters.length > 0 && (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ROSTER PERIOD</th>
                <th>DATE RANGE</th>
                <th>STATUS</th>
                <th>GENERATED BY</th>
                <th>ROSTER ID</th>
                <th>CREATED</th>
              </tr>
            </thead>
            <tbody>
              {rosters.map((roster) => (
                <tr key={roster.id}>
                  <td>
                    <strong style={{ color: "#252b3b" }}>
                      {monthName(roster.month)} {roster.year}
                    </strong>
                    <div style={{ color: "#9299a7", fontSize: "12px", marginTop: "4px" }}>
                      Monthly roster
                    </div>
                  </td>
                  <td>
                    {formatDate(roster.start_date)} – {formatDate(roster.end_date)}
                  </td>
                  <td>
                    <span
                      style={{
                        ...statusStyle(roster.status),
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "6px 11px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: 700,
                        textTransform: "capitalize"
                      }}
                    >
                      {roster.status || "draft"}
                    </span>
                  </td>
                  <td>{roster.generated_by ?? "—"}</td>
                  <td>#{roster.id}</td>
                  <td>{formatDateTime(roster.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && rosters.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "42px 20px",
            border: "1px dashed #dfe3eb",
            borderRadius: "12px",
            color: "#8991a0"
          }}
        >
          <CalendarDays size={34} style={{ marginBottom: "10px", opacity: 0.65 }} />
          <h3 style={{ color: "#343b4b", margin: "0 0 7px" }}>No rosters yet</h3>
          <p style={{ margin: 0 }}>Create a roster through the Rosters API to see it here.</p>
        </div>
      )}

      {lastUpdated && !loading && !error && (
        <p style={{ color: "#9299a7", fontSize: "12px", margin: "16px 0 0" }}>
          Last refreshed: {lastUpdated.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
          })}
        </p>
      )}
    </section>
  );
}


function RosterEntriesPage() {
  const [entries, setEntries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [rosters, setRosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [savingEntry, setSavingEntry] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [entryForm, setEntryForm] = useState({
    roster_id: "",
    employee_id: "",
    work_date: "",
    shift: "morning",
    status: "scheduled",
    notes: ""
  });

  const loadEntries = async () => {
    setLoading(true);
    setError("");
    try {
      const [entryResponse, employeeResponse, rosterResponse] = await Promise.all([
        fetch(`${API_URL}/roster-entries/`),
        fetch(`${API_URL}/employees/`),
        fetch(`${API_URL}/rosters/`)
      ]);
      if (!entryResponse.ok) throw new Error("Unable to load roster entries.");
      if (!employeeResponse.ok) throw new Error("Unable to load employee details.");
      if (!rosterResponse.ok) throw new Error("Unable to load monthly rosters.");

      const [entryData, employeeData, rosterData] = await Promise.all([
        entryResponse.json(), employeeResponse.json(), rosterResponse.json()
      ]);
      setEntries(Array.isArray(entryData) ? entryData : entryData ? [entryData] : []);
      setEmployees(Array.isArray(employeeData) ? employeeData : []);
      setRosters(Array.isArray(rosterData) ? rosterData : []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEntries(); }, []);

  useEffect(() => {
    if (rosters.length && !entryForm.roster_id) {
      const roster = rosters[0];
      setEntryForm((previous) => ({
        ...previous,
        roster_id: String(roster.id),
        work_date: roster.start_date || previous.work_date
      }));
    }
  }, [rosters]);

  const handleCreateEntry = async (event) => {
    event.preventDefault();
    setSavingEntry(true);
    setFormError("");
    setFormSuccess("");
    try {
      const response = await fetch(`${API_URL}/roster-entries/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roster_id: Number(entryForm.roster_id),
          employee_id: Number(entryForm.employee_id),
          assignment_id: null,
          work_date: entryForm.work_date,
          status: entryForm.status,
          shift: entryForm.shift || null,
          notes: entryForm.notes.trim() || null
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(typeof result.detail === "string" ? result.detail : JSON.stringify(result.detail || result));
      }
      setEntries((previous) => [...previous, result]);
      setFormSuccess("Roster entry created successfully.");
      setShowAddForm(false);
      setEntryForm((previous) => ({ ...previous, employee_id: "", notes: "" }));
      setLastUpdated(new Date());
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSavingEntry(false);
    }
  };

  const employeeName = (employeeId) => {
    const employee = employees.find((item) => item.id === employeeId);
    return employee ? employee.full_name : `Employee #${employeeId}`;
  };

  const formatDate = (value) => {
    if (!value) return "—";
    const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
    if (!year || !month || !day) return value;
    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
      day: "2-digit", month: "short", year: "numeric"
    });
  };

  const statusAppearance = (status) => {
    const value = String(status || "scheduled").toLowerCase();
    if (["scheduled", "published", "active"].includes(value)) return { background: "#e8f7ef", color: "#16834f" };
    if (["off", "weekly_off", "leave"].includes(value)) return { background: "#fff4e5", color: "#a66a08" };
    if (["cancelled", "absent"].includes(value)) return { background: "#fff0f0", color: "#c43d3d" };
    return { background: "#eef2ff", color: "#4f46a5" };
  };

  const filteredEntries = entries.filter((entry) => {
    const search = searchTerm.trim().toLowerCase();
    if (!search) return true;
    return [employeeName(entry.employee_id), entry.work_date, entry.shift, entry.status, entry.notes, entry.roster_id]
      .some((value) => String(value ?? "").toLowerCase().includes(search));
  });
  const scheduledCount = entries.filter((entry) => String(entry.status).toLowerCase() === "scheduled").length;
  const morningCount = entries.filter((entry) => String(entry.shift || "").toLowerCase() === "morning").length;

  const selectedRoster = rosters.find((item) => String(item.id) === entryForm.roster_id);

  return (
    <section className="panel employee-panel" style={{ padding: "26px 28px" }}>
      <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", marginBottom: "22px" }}>
        <div>
          <h3 style={{ marginBottom: "6px" }}>Employee Roster Entries</h3>
          <p>View and manage daily employee schedules in the DATASTRAW database</p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="button" className="primary-btn" onClick={() => { setFormError(""); setFormSuccess(""); setShowAddForm(true); }} style={{ padding: "11px 17px" }}>
            <Plus size={16} /> Add Entry
          </button>
          <button type="button" onClick={loadEntries} disabled={loading} className="primary-btn" style={{ padding: "11px 17px", opacity: loading ? 0.7 : 1 }}>
            <RefreshCw size={16} /> {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {formSuccess && <p style={{ color: "#16834f", padding: "11px 13px", background: "#e8f7ef", borderRadius: "8px" }}>{formSuccess}</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "14px", marginBottom: "22px" }}>
        {[
          { label: "Total Entries", value: entries.length, color: "#6555df" },
          { label: "Scheduled", value: scheduledCount, color: "#16834f" },
          { label: "Morning Shifts", value: morningCount, color: "#3268c5" }
        ].map((item) => (
          <div key={item.label} style={{ padding: "17px 19px", border: "1px solid #edf0f5", borderRadius: "12px", background: "#fff" }}>
            <p style={{ margin: 0, color: "#8991a0", fontSize: "13px" }}>{item.label}</p>
            <h2 style={{ margin: "8px 0 0", color: item.color, fontSize: "27px" }}>{item.value}</h2>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", border: "1px solid #e1e5ed", borderRadius: "9px", padding: "0 13px", maxWidth: "430px", background: "#fff", marginBottom: "18px" }}>
        <Search size={18} color="#9299a7" />
        <input type="text" placeholder="Search employee, date, shift or status..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} style={{ width: "100%", border: "none", outline: "none", padding: "13px 0", fontSize: "14px" }} />
      </div>

      {error && <p role="alert" style={{ color: "#b42318", padding: "12px", background: "#fff0ef", borderRadius: "8px" }}>{error}</p>}
      {loading && <p>Loading roster entries...</p>}
      {!loading && !error && filteredEntries.length > 0 && (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>WORK DATE</th><th>EMPLOYEE</th><th>ROSTER ID</th><th>SHIFT</th><th>STATUS</th><th>NOTES</th></tr></thead>
            <tbody>
              {filteredEntries.map((entry) => (
                <tr key={entry.id}>
                  <td><strong>{formatDate(entry.work_date)}</strong></td>
                  <td>{employeeName(entry.employee_id)}</td>
                  <td>#{entry.roster_id}</td>
                  <td style={{ textTransform: "capitalize" }}>{entry.shift || "—"}</td>
                  <td><span style={{ ...statusAppearance(entry.status), display: "inline-flex", padding: "6px 11px", borderRadius: "20px", fontSize: "12px", fontWeight: 700, textTransform: "capitalize" }}>{String(entry.status || "scheduled").replaceAll("_", " ")}</span></td>
                  <td>{entry.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && !error && filteredEntries.length === 0 && <p style={{ color: "#8991a0", padding: "22px 0" }}>{searchTerm ? "No matching roster entries found." : "No roster entries have been created yet."}</p>}
      {lastUpdated && !loading && !error && <p style={{ color: "#9299a7", fontSize: "12px", margin: "16px 0 0" }}>Last refreshed: {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>}

      {showAddForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: "540px", padding: "26px", borderRadius: "14px", boxShadow: "0 15px 50px rgba(0,0,0,0.2)", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <div><h2 style={{ margin: 0 }}>Add Roster Entry</h2><p style={{ color: "#8991a0", margin: "6px 0 0" }}>Schedule an employee for a roster date</p></div>
              <button type="button" onClick={() => setShowAddForm(false)} disabled={savingEntry} style={{ border: "none", background: "#f1f2f6", padding: "9px", borderRadius: "8px", cursor: "pointer" }}><X size={19} /></button>
            </div>
            {formError && <p role="alert" style={{ color: "#b42318", background: "#fff0ef", padding: "10px", borderRadius: "8px" }}>{formError}</p>}
            <form onSubmit={handleCreateEntry}>
              <div style={{ marginBottom: "14px" }}>
                <label>Monthly Roster *</label>
                <select required value={entryForm.roster_id} onChange={(event) => { const roster = rosters.find((item) => String(item.id) === event.target.value); setEntryForm({ ...entryForm, roster_id: event.target.value, work_date: roster?.start_date || "" }); }} style={formInputStyle}>
                  <option value="">Select roster</option>
                  {rosters.map((roster) => <option key={roster.id} value={roster.id}>{new Date(2000, Number(roster.month) - 1, 1).toLocaleString("en-IN", { month: "long" })} {roster.year} (#{roster.id})</option>)}
                </select>
                {rosters.length === 0 && <p style={{ color: "#b42318", fontSize: "12px" }}>Create a monthly roster before adding entries.</p>}
              </div>
              <div style={{ marginBottom: "14px" }}>
                <label>Employee *</label>
                <select required value={entryForm.employee_id} onChange={(event) => setEntryForm({ ...entryForm, employee_id: event.target.value })} style={formInputStyle}>
                  <option value="">Select employee</option>
                  {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.full_name} ({employee.employee_code})</option>)}
                </select>
              </div>
              <div style={{ marginBottom: "14px" }}>
                <label>Work Date *</label>
                <input type="date" required min={selectedRoster?.start_date || undefined} max={selectedRoster?.end_date || undefined} value={entryForm.work_date} onChange={(event) => setEntryForm({ ...entryForm, work_date: event.target.value })} style={formInputStyle} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "14px" }}>
                <div><label>Shift</label><select value={entryForm.shift} onChange={(event) => setEntryForm({ ...entryForm, shift: event.target.value })} style={formInputStyle}><option value="morning">Morning</option><option value="afternoon">Afternoon</option><option value="evening">Evening</option><option value="night">Night</option></select></div>
                <div><label>Status</label><select value={entryForm.status} onChange={(event) => setEntryForm({ ...entryForm, status: event.target.value })} style={formInputStyle}><option value="scheduled">Scheduled</option><option value="weekly_off">Weekly Off</option><option value="leave">Leave</option><option value="absent">Absent</option></select></div>
              </div>
              <div style={{ marginBottom: "20px" }}><label>Notes</label><textarea rows={3} value={entryForm.notes} onChange={(event) => setEntryForm({ ...entryForm, notes: event.target.value })} placeholder="Optional notes" style={{ ...formInputStyle, resize: "vertical" }} /></div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button type="submit" className="primary-btn" disabled={savingEntry || rosters.length === 0 || employees.length === 0} style={{ flex: 1, justifyContent: "center" }}>{savingEntry ? "Saving..." : "Save Entry"}</button>
                <button type="button" onClick={() => setShowAddForm(false)} disabled={savingEntry} style={{ padding: "12px 18px", border: "1px solid #ddd", borderRadius: "8px", background: "#fff", cursor: "pointer" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}


function MonthlyCalendarPage() {
  const [entries, setEntries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [rosters, setRosters] = useState([]);
  const [month, setMonth] = useState(11);
  const [year, setYear] = useState(2026);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCalendarData = async () => {
    setLoading(true);
    setError("");
    try {
      const [entryRes, employeeRes, rosterRes, holidayRes] = await Promise.all([
        fetch(`${API_URL}/roster-entries/`),
        fetch(`${API_URL}/employees/`),
        fetch(`${API_URL}/rosters/`),
        fetch(`${API_URL}/holidays/`)
      ]);

      if (!entryRes.ok) throw new Error("Unable to load roster entries.");
      if (!employeeRes.ok) throw new Error("Unable to load employees.");
      if (!rosterRes.ok) throw new Error("Unable to load rosters.");
      if (!holidayRes.ok) throw new Error("Unable to load holidays.");

      const [entryData, employeeData, rosterData, holidayData] = await Promise.all([
        entryRes.json(), employeeRes.json(), rosterRes.json(), holidayRes.json()
      ]);

      setEntries(Array.isArray(entryData) ? entryData : []);
      setEmployees(Array.isArray(employeeData) ? employeeData : []);
      const rosterList = Array.isArray(rosterData) ? rosterData : [];
      setRosters(rosterList);
      setHolidays(Array.isArray(holidayData) ? holidayData : []);

      if (rosterList.length) {
        const latest = [...rosterList].sort((a, b) =>
          (Number(b.year) * 100 + Number(b.month)) -
          (Number(a.year) * 100 + Number(a.month))
        )[0];
        setMonth(Number(latest.month) - 1);
        setYear(Number(latest.year));
      }
    } catch (err) {
      setError(err.message || "Unable to load calendar.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendarData();
  }, []);

  const monthLabel = new Date(year, month, 1).toLocaleString("en-IN", {
    month: "long", year: "numeric"
  });
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const employeeName = (id) =>
    employees.find((employee) => Number(employee.id) === Number(id))?.full_name ||
    `Employee #${id}`;

  const dateKey = (day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const monthEntries = entries.filter((entry) =>
    String(entry.work_date || "").slice(0, 7) ===
    `${year}-${String(month + 1).padStart(2, "0")}`
  );
  const monthHolidays = holidays.filter((holiday) =>
    String(holiday.holiday_date || "").slice(0, 7) ===
    `${year}-${String(month + 1).padStart(2, "0")}`
  );

  const shiftColor = (shift) => {
    const value = String(shift || "").toLowerCase();
    if (value.includes("morning")) return { bg: "#fff4d8", color: "#986500" };
    if (value.includes("evening")) return { bg: "#e9e8ff", color: "#5548c8" };
    if (value.includes("night")) return { bg: "#e6edff", color: "#3156a8" };
    return { bg: "#e9f7ef", color: "#18794e" };
  };

  const changeMonth = (direction) => {
    const next = new Date(year, month + direction, 1);
    setMonth(next.getMonth());
    setYear(next.getFullYear());
  };

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e9ebf1",
    borderRadius: "12px",
    padding: "16px",
    minHeight: "112px",
    boxSizing: "border-box"
  };

  return (
    <section className="panel employee-panel">
      <div className="panel-heading" style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: "14px"
      }}>
        <div>
          <h3>Monthly Workforce Calendar</h3>
          <p>View employee shifts and holidays by day</p>
        </div>
        <button type="button" className="primary-btn" onClick={loadCalendarData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <p style={{ color: "#c0392b", margin: "14px 0" }}>{error}</p>}

      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        gap: "12px", flexWrap: "wrap", margin: "22px 0"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month"
            style={{ border: "1px solid #e1e5ed", background: "#fff", borderRadius: "8px",
              padding: "9px 14px", cursor: "pointer", fontSize: "20px" }}>‹</button>
          <h2 style={{ margin: 0, minWidth: "190px", textAlign: "center", fontSize: "21px" }}>
            {monthLabel}
          </h2>
          <button type="button" onClick={() => changeMonth(1)} aria-label="Next month"
            style={{ border: "1px solid #e1e5ed", background: "#fff", borderRadius: "8px",
              padding: "9px 14px", cursor: "pointer", fontSize: "20px" }}>›</button>
        </div>
        <button type="button" onClick={() => { setMonth(11); setYear(2026); }}
          style={{ border: "1px solid #dedbff", background: "#f3f1ff", color: "#6254d9",
            padding: "10px 15px", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}>
          December 2026
        </button>
      </div>

      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "16px",
        color: "#687080", fontSize: "13px" }}>
        <span>🟡 Morning shift</span>
        <span>🟣 Evening shift</span>
        <span>🔵 Night shift</span>
        <span>🔴 Holiday</span>
      </div>

      {loading ? <p>Loading calendar...</p> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: "7px", minWidth: "620px" }}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} style={{ padding: "10px 4px", textAlign: "center",
              color: "#8b93a1", fontSize: "12px", fontWeight: 700 }}>{day}</div>
          ))}
          {cells.map((day, index) => {
            if (!day) return <div key={`blank-${index}`} style={{ minHeight: "112px" }} />;
            const key = dateKey(day);
            const dayEntries = monthEntries.filter((entry) =>
              String(entry.work_date).slice(0, 10) === key
            );
            const dayHolidays = monthHolidays.filter((holiday) =>
              String(holiday.holiday_date).slice(0, 10) === key
            );
            return (
              <div key={key} style={{ ...cardStyle, minHeight: "112px", padding: "9px",
                background: dayHolidays.length ? "#fff8f8" : "#fff" }}>
                <div style={{ fontWeight: 700, color: "#343b4b", marginBottom: "8px" }}>{day}</div>
                <div style={{ display: "grid", gap: "5px" }}>
                  {dayHolidays.map((holiday) => (
                    <div key={`holiday-${holiday.id}`} style={{ background: "#ffe8ec",
                      color: "#a12b48", padding: "5px", borderRadius: "6px",
                      fontSize: "11px", overflowWrap: "anywhere" }}>
                      <strong>Holiday</strong><br />{holiday.name}
                    </div>
                  ))}
                  {dayEntries.map((entry) => {
                    const colors = shiftColor(entry.shift);
                    return (
                      <div key={entry.id} title={`${employeeName(entry.employee_id)} - ${entry.shift || "Shift not set"}`}
                        style={{ background: colors.bg, color: colors.color, padding: "5px",
                          borderRadius: "6px", fontSize: "11px", lineHeight: 1.35,
                          overflowWrap: "anywhere" }}>
                        <strong>{employeeName(entry.employee_id)}</strong>
                        <span style={{ display: "block" }}>
                          {entry.shift ? `${entry.shift} shift` : entry.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p style={{ color: "#9299a7", fontSize: "12px", marginTop: "16px" }}>
        {monthEntries.length} roster entr{monthEntries.length === 1 ? "y" : "ies"} and
        {" "}{monthHolidays.length} holiday{monthHolidays.length === 1 ? "" : "s"} shown.
        {" "}Select Roster Entries in the sidebar to add or manage daily schedules.
      </p>
      {rosters.length === 0 && !loading && (
        <p style={{ color: "#9299a7", fontSize: "13px" }}>
          No monthly roster has been created yet.
        </p>
      )}
    </section>
  );
}


function ManagementPage({ page }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editForm, setEditForm] = useState({
    employee_code: "",
    full_name: "",
    email: "",
    phone: "",
    role: "employee"
  });

  const [showBrandForm, setShowBrandForm] = useState(false);
  const [brandForm, setBrandForm] = useState({
    name: "",
    description: ""
  });

  const [saving, setSaving] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const endpoints = {
    Employees: "/employees/",
    Brands: "/brands/",
    Processes: "/processes/",
    Pods: "/pods/",
    Assignments: "/assignments/",
    Availability: "/availability/",
    Leaves: "/leaves/",
    Holidays: "/holidays/",
    Rosters: "/rosters/"
  };

  const loadRecords = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}${endpoints[page]}`);

      if (!response.ok) {
        throw new Error(`Unable to load ${page}.`);
      }

      const data = await response.json();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (endpoints[page]) {
      setSearchTerm("");
      setActionMessage("");
      setActionError("");
      loadRecords();
    }
  }, [page]);

  const formatValue = (value) => {
    if (value === null || value === undefined) return "-";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  };

  // EDIT EMPLOYEE
  const openEditForm = (employee) => {
    setEditingEmployee(employee);

    setEditForm({
      employee_code: employee.employee_code || "",
      full_name: employee.full_name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      role: employee.role || "employee"
    });

    setActionMessage("");
    setActionError("");
  };

  // UPDATE EMPLOYEE
  const handleEditSubmit = async (e) => {
    e.preventDefault();

    if (!editingEmployee) return;

    setSaving(true);
    setActionMessage("");
    setActionError("");

    try {
      const response = await fetch(
        `${API_URL}/employees/${editingEmployee.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...editForm,
            phone: editForm.phone.trim() || null
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : JSON.stringify(result.detail || result)
        );
      }

      setRecords((previous) =>
        previous.map((employee) =>
          employee.id === editingEmployee.id
            ? { ...employee, ...result }
            : employee
        )
      );

      setEditingEmployee(null);
      setActionMessage("Employee updated successfully!");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ACTIVATE / DEACTIVATE EMPLOYEE
  const handleToggleActive = async (employee) => {
    const newStatus = !employee.is_active;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${employee.full_name}?`
    );

    if (!confirmed) return;

    setActionMessage("");
    setActionError("");

    try {
      const response = await fetch(
        `${API_URL}/employees/${employee.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_active: newStatus })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : JSON.stringify(result.detail || result)
        );
      }

      setRecords((previous) =>
        previous.map((item) =>
          item.id === employee.id
            ? { ...item, ...result, is_active: newStatus }
            : item
        )
      );

      setActionMessage(
        `${employee.full_name} ${
          newStatus ? "activated" : "deactivated"
        } successfully!`
      );
    } catch (err) {
      setActionError(err.message);
    }
  };

  // CREATE BRAND
  const handleCreateBrand = async (e) => {
    e.preventDefault();

    setSaving(true);
    setActionMessage("");
    setActionError("");

    try {
      const response = await fetch(`${API_URL}/brands/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: brandForm.name.trim(),
          description: brandForm.description.trim() || null
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : JSON.stringify(result.detail || result)
        );
      }

      setRecords((previous) => [...previous, result]);
      setBrandForm({ name: "", description: "" });
      setShowBrandForm(false);
      setActionMessage("Brand created successfully!");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // SEARCH
  const filteredRecords = records.filter((record) => {
    if (!searchTerm.trim()) return true;

    const search = searchTerm.toLowerCase();

    return Object.values(record).some((value) =>
      String(value ?? "").toLowerCase().includes(search)
    );
  });

  const columns =
    page === "Employees" && records.length > 0
      ? [
          "employee_code",
          "full_name",
          "email",
          "phone",
          "role",
          "id",
          "is_active",
          "created_at"
        ]
      : records.length > 0
        ? Object.keys(records[0])
        : [];

  return (
    <>
      <section className="panel employee-panel">
        <div
          className="panel-heading"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px"
          }}
        >
          <div>
            <h3>{page} Management</h3>
            <p>Live records from DATASTRAW PostgreSQL database</p>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {page === "Brands" && (
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setBrandForm({ name: "", description: "" });
                  setActionMessage("");
                  setActionError("");
                  setShowBrandForm(true);
                }}
                style={{ padding: "10px 15px" }}
              >
                <Plus size={16} />
                Add Brand
              </button>
            )}

            <button
              type="button"
              onClick={loadRecords}
              disabled={loading}
              className="primary-btn"
              style={{ padding: "10px 15px" }}
            >
              <RefreshCw size={16} />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {(page === "Employees" || page === "Brands") && (
          <div style={{ margin: "20px 0" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                border: "1px solid #e1e5ed",
                borderRadius: "9px",
                padding: "0 13px",
                maxWidth: "450px",
                background: "#fff"
              }}
            >
              <Search size={18} color="#9299a7" />
              <input
                type="text"
                placeholder={`Search ${page.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  padding: "13px 0",
                  fontSize: "14px"
                }}
              />
            </div>
          </div>
        )}

        {actionMessage && (
          <p style={{ color: "green", margin: "12px 0" }}>
            {actionMessage}
          </p>
        )}

        {actionError && (
          <p style={{ color: "red", margin: "12px 0" }}>
            {actionError}
          </p>
        )}

        {loading && <p>Loading {page.toLowerCase()}...</p>}

        {error && <p style={{ color: "red" }}>{error}</p>}

        {!loading && !error && filteredRecords.length > 0 && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column}>
                      {column.replaceAll("_", " ").toUpperCase()}
                    </th>
                  ))}
                  {page === "Employees" && <th>ACTIONS</th>}
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record, index) => (
                  <tr key={record.id ?? index}>
                    {columns.map((column) => (
                      <td key={column}>
                        {column === "is_active" ? (
                          <span
                            className={`status ${
                              record.is_active ? "active" : "inactive"
                            }`}
                          >
                            {record.is_active ? "Active" : "Inactive"}
                          </span>
                        ) : (
                          formatValue(record[column])
                        )}
                      </td>
                    ))}

                    {page === "Employees" && (
                      <td>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap"
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => openEditForm(record)}
                            title="Edit employee"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                              padding: "7px 10px",
                              border: "1px solid #dedbff",
                              borderRadius: "7px",
                              background: "#f1efff",
                              color: "#6555df",
                              cursor: "pointer"
                            }}
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleActive(record)}
                            style={{
                              padding: "7px 10px",
                              border: "1px solid #e5e7eb",
                              borderRadius: "7px",
                              background: record.is_active
                                ? "#fff1f1"
                                : "#eaf8f0",
                              color: record.is_active
                                ? "#d04444"
                                : "#188653",
                              cursor: "pointer"
                            }}
                          >
                            {record.is_active ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredRecords.length === 0 && (
          <p>
            {searchTerm
              ? "No matching records found."
              : `No ${page.toLowerCase()} records found.`}
          </p>
        )}
      </section>

      {/* EDIT EMPLOYEE POPUP */}
      {editingEmployee && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <div style={modalHeaderStyle}>
              <div>
                <h2 style={{ margin: 0 }}>Edit Employee</h2>
                <p style={{ color: "#8b93a1", marginTop: "6px" }}>
                  Update employee information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingEmployee(null)}
                disabled={saving}
                style={closeButtonStyle}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div style={{ marginBottom: "15px" }}>
                <label>Employee Code *</label>
                <input
                  required
                  minLength={2}
                  maxLength={30}
                  value={editForm.employee_code}
                  onChange={(e) =>
                    setEditForm({ ...editForm, employee_code: e.target.value })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Full Name *</label>
                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={editForm.full_name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, full_name: e.target.value })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Email Address *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "15px" }}>
                <label>Phone Number</label>
                <input
                  maxLength={20}
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm({ ...editForm, phone: e.target.value })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "22px" }}>
                <label>Employee Role</label>
                <select
                  value={editForm.role}
                  onChange={(e) =>
                    setEditForm({ ...editForm, role: e.target.value })
                  }
                  style={formInputStyle}
                >
                  <option value="employee">Employee</option>
                  <option value="team_lead">Team Lead</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                  style={{ flex: 1, justifyContent: "center" }}
                >
                  {saving ? "Updating..." : "Update Employee"}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingEmployee(null)}
                  disabled={saving}
                  style={cancelButtonStyle}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD BRAND POPUP */}
      {showBrandForm && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <div style={modalHeaderStyle}>
              <div>
                <h2 style={{ margin: 0 }}>Add New Brand</h2>
                <p style={{ color: "#8b93a1", marginTop: "6px" }}>
                  Enter brand information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowBrandForm(false)}
                disabled={saving}
                style={closeButtonStyle}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateBrand}>
              <div style={{ marginBottom: "16px" }}>
                <label>Brand Name *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  placeholder="Enter brand name"
                  value={brandForm.name}
                  onChange={(e) =>
                    setBrandForm({ ...brandForm, name: e.target.value })
                  }
                  style={formInputStyle}
                />
              </div>

              <div style={{ marginBottom: "22px" }}>
                <label>Description</label>
                <textarea
                  rows={4}
                  maxLength={255}
                  placeholder="Enter brand description (optional)"
                  value={brandForm.description}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      description: e.target.value
                    })
                  }
                  style={{ ...formInputStyle, resize: "vertical" }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                  style={{ flex: 1, justifyContent: "center" }}
                >
                  {saving ? "Saving..." : "Save Brand"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowBrandForm(false)}
                  disabled={saving}
                  style={cancelButtonStyle}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(15, 23, 42, 0.55)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1100,
  padding: "20px"
};

const modalContentStyle = {
  background: "#fff",
  width: "100%",
  maxWidth: "500px",
  padding: "28px",
  borderRadius: "14px",
  boxShadow: "0 15px 50px rgba(0,0,0,0.2)",
  maxHeight: "90vh",
  overflowY: "auto"
};

const modalHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "20px"
};

const closeButtonStyle = {
  border: "none",
  background: "#f1f2f6",
  padding: "9px",
  borderRadius: "8px",
  cursor: "pointer"
};

const cancelButtonStyle = {
  padding: "12px 18px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  background: "#fff",
  cursor: "pointer"
};

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">D</div>
          <div>
            <h2>DATASTRAW</h2>
            <span>SMART ROSTER</span>
          </div>
        </div>

        <div className="nav-menu">
          {navigation.map((item, index) =>
            item.title ? (
              <p className="nav-title" key={`${item.title}-${index}`}>
                {item.title}
              </p>
            ) : (
              <button
                key={item.name}
                className={`nav-link ${
                  activePage === item.name ? "selected" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
              >
                <item.icon size={19} />
                <span>{item.name}</span>
              </button>
            )
          )}
        </div>

        <div className="sidebar-footer">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>System Admin</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu />
            </button>

            <div>
              <h3>{activePage}</h3>
              <p>Home / {activePage}</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
            </div>

            <button className="notification-btn">
              <Bell size={19} />
              <span />
            </button>

            <div className="profile">
              <div className="admin-avatar">A</div>
              <div>
                <strong>Admin</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Dashboard" ? (
            <Dashboard />
          ) : activePage === "Rosters" ? (
            <RosterManagementPage />
          ) : activePage === "Roster Entries" ? (
            <RosterEntriesPage />
          ) : activePage === "Calendar" ? (
            <MonthlyCalendarPage />
          ) : (
            <ManagementPage page={activePage} />
          )}

          <footer>
            © 2026 DATASTRAW Smart Roster Management System
          </footer>
        </div>
      </main>
    </div>
  );
}
