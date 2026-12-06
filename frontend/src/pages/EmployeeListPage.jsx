import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useReactTable, getCoreRowModel, getSortedRowModel, flexRender } from "@tanstack/react-table";
import { Search, X, UserPlus, Eye, Pencil, Trash2, ArrowUpDown } from "lucide-react";
import { fetchEmployees, searchEmployeesApi, deleteEmployeeApi } from "../api/employeeApi";
import Avatar from "../components/Avatar";
import EmployeeDetailModal from "../components/EmployeeDetailModal";
import { formatCurrency, formatDate } from "../utils/formatters";

export default function EmployeeListPage() {
  const queryClient = useQueryClient();
  const [departmentInput, setDepartmentInput] = useState("");
  const [positionInput, setPositionInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState({ department: "", position: "" });
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [sorting, setSorting] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch({ department: departmentInput.trim(), position: positionInput.trim() }), 350);
    return () => clearTimeout(timer);
  }, [departmentInput, positionInput]);

  const isSearching = Boolean(debouncedSearch.department || debouncedSearch.position);
  const { data: employees = [], isLoading, isError, error } = useQuery({
    queryKey: ["employees", debouncedSearch],
    queryFn: () => (isSearching ? searchEmployeesApi(debouncedSearch) : fetchEmployees()),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEmployeeApi,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["employees"] }); setFeedback({ type: "success", text: "Employee deleted successfully." }); },
    onError: (err) => setFeedback({ type: "error", text: err.message || "Failed to delete employee." }),
  });

  const handleDelete = (emp) => {
    setFeedback({ type: "", text: "" });
    if (window.confirm("Are you sure you want to delete " + emp.first_name + " " + emp.last_name + "?")) deleteMutation.mutate(emp.employee_id);
  };

  const handleClearSearch = () => { setDepartmentInput(""); setPositionInput(""); setDebouncedSearch({ department: "", position: "" }); };

  const columns = useMemo(() => [
    { id: "avatar", header: "Photo", enableSorting: false, cell: ({ row }) => <Avatar src={row.original.profile_picture} alt={row.original.first_name + " " + row.original.last_name} size={42} /> },
    { accessorFn: (r) => r.first_name + " " + r.last_name, id: "fullName", header: "Employee", cell: ({ row }) => <div><div className="emp-name">{row.original.first_name} {row.original.last_name}</div><div className="emp-email">{row.original.email}</div></div> },
    { accessorKey: "position", header: "Position" },
    { accessorKey: "department", header: "Department", cell: ({ getValue }) => <span className="dept-pill">{getValue()}</span> },
    { accessorKey: "salary", header: "Salary", cell: ({ getValue }) => formatCurrency(getValue()) },
    { accessorKey: "date_of_joining", header: "Joined", cell: ({ getValue }) => formatDate(getValue()) },
    { id: "actions", header: "Actions", enableSorting: false, cell: ({ row }) => {
      const emp = row.original;
      return (
        <div className="action-group">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedEmployee(emp)}><Eye size={15} /><span>View</span></button>
          <Link to={"/employees/" + emp.employee_id + "/edit"} className="btn btn-outline btn-sm"><Pencil size={15} /><span>Edit</span></Link>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(emp)} disabled={deleteMutation.isPending}><Trash2 size={15} /><span>Delete</span></button>
        </div>
      );
    }},
  ], [deleteMutation.isPending]);

  const table = useReactTable({ data: employees, columns, state: { sorting }, onSortingChange: setSorting, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel() });

  return (
    <section className="page-container">
      <div className="page-header">
        <div><h1>Employees</h1><p className="muted-text">Manage your team records, roles, and profile photos</p></div>
        <Link to="/employees/new" className="btn btn-primary"><UserPlus size={18} /><span>Add Employee</span></Link>
      </div>
      {feedback.text && <div className={"alert " + (feedback.type === "error" ? "alert-error" : "alert-success")} role="status">{feedback.text}</div>}
      <div className="card search-bar">
        <div className="search-field"><label htmlFor="search-dept">Department</label><div className="input-icon-wrap"><Search size={16} /><input id="search-dept" type="text" value={departmentInput} onChange={(e) => setDepartmentInput(e.target.value)} placeholder="Filter by department (e.g. Engineering)" /></div></div>
        <div className="search-field"><label htmlFor="search-pos">Position</label><div className="input-icon-wrap"><Search size={16} /><input id="search-pos" type="text" value={positionInput} onChange={(e) => setPositionInput(e.target.value)} placeholder="Filter by position (e.g. Developer)" /></div></div>
        {(departmentInput || positionInput) && <button type="button" className="btn btn-outline search-clear-btn" onClick={handleClearSearch}><X size={16} /><span>Clear Search</span></button>}
      </div>
      {isLoading ? <div className="card state-box">Loading employees...</div> : isError ? <div className="alert alert-error" role="alert">{error?.message || "Failed to load employees."}</div> : employees.length === 0 ? (
        <div className="card state-box">
          <h3>{isSearching ? "No matching employees found" : "No employees yet"}</h3>
          <p className="muted-text">{isSearching ? "Try adjusting your department or position filters, or clear the search." : "Click Add Employee to create your first employee record."}</p>
          {isSearching ? <button type="button" className="btn btn-outline" onClick={handleClearSearch}>Clear Search</button> : <Link to="/employees/new" className="btn btn-primary">Add Employee</Link>}
        </div>
      ) : (
        <div className="card table-wrapper">
          <table className="data-table">
            <thead>{table.getHeaderGroups().map((hg) => <tr key={hg.id}>{hg.headers.map((h) => <th key={h.id} onClick={h.column.getToggleSortingHandler()} className={h.column.getCanSort() ? "sortable-th" : ""}><span className="th-inner">{flexRender(h.column.columnDef.header, h.getContext())}{h.column.getCanSort() && <ArrowUpDown size={13} />}</span></th>)}</tr>)}</thead>
            <tbody>{table.getRowModel().rows.map((r) => <tr key={r.id}>{r.getVisibleCells().map((c) => <td key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <EmployeeDetailModal employee={selectedEmployee} onClose={() => setSelectedEmployee(null)} />
    </section>
  );
}
