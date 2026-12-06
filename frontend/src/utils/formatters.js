export const formatCurrency = (a) => (a === undefined || a === null || Number.isNaN(Number(a))) ? "$0" : new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(Number(a));
export const formatDate = (d) => { if (!d) return "—"; const dt = new Date(d); return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }); };
export const toDateInputValue = (d) => (!d ? "" : String(d).slice(0, 10));
