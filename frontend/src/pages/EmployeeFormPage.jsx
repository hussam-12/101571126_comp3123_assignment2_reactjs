import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Upload } from "lucide-react";
import { fetchEmployeeById, createEmployeeApi, updateEmployeeApi } from "../api/employeeApi";
import { toDateInputValue } from "../utils/formatters";
import Avatar from "../components/Avatar";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 2 * 1024 * 1024;

export default function EmployeeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", position: "", salary: "", date_of_joining: "", department: "" });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [existingPic, setExistingPic] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const { data: existingEmployee, isLoading: loadingEmployee, isError: loadFailed, error: loadError } = useQuery({
    queryKey: ["employee", id], queryFn: () => fetchEmployeeById(id), enabled: isEdit, retry: false,
  });

  useEffect(() => {
    if (existingEmployee) {
      setForm({
        first_name: existingEmployee.first_name || "", last_name: existingEmployee.last_name || "",
        email: existingEmployee.email || "", position: existingEmployee.position || "",
        salary: existingEmployee.salary ?? "", date_of_joining: toDateInputValue(existingEmployee.date_of_joining),
        department: existingEmployee.department || "",
      });
      setExistingPic(existingEmployee.profile_picture || "");
    }
  }, [existingEmployee]);

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const mutation = useMutation({
    mutationFn: (formData) => (isEdit ? updateEmployeeApi({ id, formData }) : createEmployeeApi(formData)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      if (isEdit) queryClient.invalidateQueries({ queryKey: ["employee", id] });
      navigate("/employees");
    },
    onError: (err) => setServerError(err.message || "Unable to save employee."),
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setErrors((p) => ({ ...p, profile_picture: "" })); setServerError("");
    if (!file) { setSelectedFile(null); setPreviewUrl(""); return; }
    if (!ALLOWED_TYPES.includes(file.type)) { setErrors((p) => ({ ...p, profile_picture: "Invalid file type. Choose JPEG, PNG, or WebP." })); e.target.value = ""; return; }
    if (file.size > MAX_FILE_SIZE) { setErrors((p) => ({ ...p, profile_picture: "File is too large. Maximum size is 2 MB." })); e.target.value = ""; return; }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const validate = () => {
    const next = {};
    if (!form.first_name.trim()) next.first_name = "First name is required.";
    if (!form.last_name.trim()) next.last_name = "Last name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Valid email is required.";
    if (!form.position.trim()) next.position = "Position is required.";
    if (form.salary === "" || Number(form.salary) < 0) next.salary = "Salary must be 0 or greater.";
    if (!form.date_of_joining) next.date_of_joining = "Date of joining is required.";
    if (!form.department.trim()) next.department = "Department is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault(); setServerError("");
    if (!validate()) return;
    const fd = new FormData();
    fd.append("first_name", form.first_name.trim()); fd.append("last_name", form.last_name.trim());
    fd.append("email", form.email.trim()); fd.append("position", form.position.trim());
    fd.append("salary", String(Number(form.salary))); fd.append("date_of_joining", form.date_of_joining);
    fd.append("department", form.department.trim());
    if (selectedFile) fd.append("profile_picture", selectedFile);
    mutation.mutate(fd);
  };

  if (isEdit && loadingEmployee) return <div className="page-container"><div className="card state-box">Loading employee details...</div></div>;
  if (isEdit && loadFailed) return <div className="page-container"><div className="alert alert-error">{loadError?.message || "Employee not found or access denied."}</div><Link to="/employees" className="btn btn-outline"><ArrowLeft size={16} /> Back to Employees</Link></div>;

  return (
    <section className="page-container">
      <div className="page-header">
        <div><h1>{isEdit ? "Update Employee" : "Add New Employee"}</h1><p className="muted-text">{isEdit ? "Modify employee details or replace their profile photo" : "Enter details for the new team member"}</p></div>
        <Link to="/employees" className="btn btn-outline"><ArrowLeft size={16} /><span>Back to List</span></Link>
      </div>
      <div className="card form-card">
        {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="upload-preview-row">
            {previewUrl ? <img src={previewUrl} alt="Selected preview" className="avatar-img" style={{ width: 84, height: 84 }} /> : <Avatar src={existingPic} alt="Current profile" size={84} />}
            <div className="upload-controls">
              <label htmlFor="profile_picture" className="btn btn-secondary btn-sm"><Upload size={16} /><span>{selectedFile ? "Change Selected Image" : "Upload Profile Picture"}</span></label>
              <input id="profile_picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="sr-only" />
              <small className="muted-text">JPEG, PNG, or WebP · Max 2 MB</small>
              {errors.profile_picture && <span className="field-error">{errors.profile_picture}</span>}
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group"><label htmlFor="first_name">First Name</label><input id="first_name" type="text" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />{errors.first_name && <span className="field-error">{errors.first_name}</span>}</div>
            <div className="form-group"><label htmlFor="last_name">Last Name</label><input id="last_name" type="text" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />{errors.last_name && <span className="field-error">{errors.last_name}</span>}</div>
            <div className="form-group"><label htmlFor="email">Work Email</label><input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />{errors.email && <span className="field-error">{errors.email}</span>}</div>
            <div className="form-group"><label htmlFor="department">Department</label><input id="department" type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. Engineering" required />{errors.department && <span className="field-error">{errors.department}</span>}</div>
            <div className="form-group"><label htmlFor="position">Position</label><input id="position" type="text" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="e.g. Software Developer" required />{errors.position && <span className="field-error">{errors.position}</span>}</div>
            <div className="form-group"><label htmlFor="salary">Annual Salary (CAD)</label><input id="salary" type="number" min="0" step="100" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} required />{errors.salary && <span className="field-error">{errors.salary}</span>}</div>
            <div className="form-group"><label htmlFor="date_of_joining">Date of Joining</label><input id="date_of_joining" type="date" value={form.date_of_joining} onChange={(e) => setForm({ ...form, date_of_joining: e.target.value })} required />{errors.date_of_joining && <span className="field-error">{errors.date_of_joining}</span>}</div>
          </div>
          <div className="form-actions">
            <Link to="/employees" className="btn btn-outline">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Employee"}</button>
          </div>
        </form>
      </div>
    </section>
  );
}
