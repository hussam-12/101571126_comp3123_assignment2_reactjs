import { X, Mail, Briefcase, Building2, DollarSign, Calendar } from "lucide-react";
import Avatar from "./Avatar";
import { formatCurrency, formatDate } from "../utils/formatters";
export default function EmployeeDetailModal({ employee, onClose }) {
  if (!employee) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="emp-modal-title" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="emp-modal-title">Employee Profile</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal"><X size={20} /></button>
        </div>
        <div className="modal-profile-hero">
          <Avatar src={employee.profile_picture} alt={employee.first_name + " " + employee.last_name} size={96} />
          <div><h3>{employee.first_name} {employee.last_name}</h3><p className="muted-text">{employee.position} · {employee.department}</p></div>
        </div>
        <dl className="detail-grid">
          <div><dt><Mail size={14} /> Email</dt><dd>{employee.email}</dd></div>
          <div><dt><Briefcase size={14} /> Position</dt><dd>{employee.position}</dd></div>
          <div><dt><Building2 size={14} /> Department</dt><dd>{employee.department}</dd></div>
          <div><dt><DollarSign size={14} /> Salary</dt><dd>{formatCurrency(employee.salary)}</dd></div>
          <div><dt><Calendar size={14} /> Date of Joining</dt><dd>{formatDate(employee.date_of_joining)}</dd></div>
          <div><dt>Employee ID</dt><dd className="mono-text">{employee.employee_id}</dd></div>
        </dl>
        <div className="modal-footer"><button type="button" className="btn btn-primary" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}
