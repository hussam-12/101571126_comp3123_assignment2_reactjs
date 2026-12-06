import axiosClient from "./axiosClient";
export const fetchEmployees = async () => (await axiosClient.get("/emp/employees")).data;
export const searchEmployeesApi = async ({ department, position }) => {
  const params = {};
  if (department?.trim()) params.department = department.trim();
  if (position?.trim()) params.position = position.trim();
  return (await axiosClient.get("/emp/employees/search", { params })).data;
};
export const fetchEmployeeById = async (id) => (await axiosClient.get("/emp/employees/" + id)).data;
export const createEmployeeApi = async (formData) => (await axiosClient.post("/emp/employees", formData, { headers: { "Content-Type": "multipart/form-data" } })).data;
export const updateEmployeeApi = async ({ id, formData }) => (await axiosClient.put("/emp/employees/" + id, formData, { headers: { "Content-Type": "multipart/form-data" } })).data;
export const deleteEmployeeApi = async (id) => { await axiosClient.delete("/emp/employees", { params: { eid: id } }); return id; };
