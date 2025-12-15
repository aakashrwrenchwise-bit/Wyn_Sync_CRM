import React, { useState, useMemo } from "react";
import {
  Plus,
  Filter,
  ArrowRight,
  GripVertical,
  X,
  Phone,
  Building,
  IndianRupee,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Popup from "../../../commonpopup/popup"; // ✅ adjust path to your Popup.jsx
import axios from "axios";
import { backend_url } from "../../../../config"; // adjust path if needed
import { useEffect } from "react";


export default function AdminPipeline() {
  const [draggedLead, setDraggedLead] = useState(null);
  const [draggedFromColumn, setDraggedFromColumn] = useState(null);
  const [showFilterPopover, setShowFilterPopover] = useState(false);
  const [showAddDealModal, setShowAddDealModal] = useState(false);
  const [newDeal, setNewDeal] = useState({
    name: "",
    company: "",
    value: "",
    phone: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [formSuccess, setFormSuccess] = useState({});
  const navigate = useNavigate();

  // ✅ Popup state
  const [popup, setPopup] = useState({
    open: false,
    type: "success",
    title: "",
    message: "",
  });

  const openPopup = (type, title, message) =>
    setPopup({ open: true, type, title, message });

  const closePopup = () =>
    setPopup((p) => ({ ...p, open: false }));

  const [columns, setColumns] = useState([
    {
      id: "new",
      title: "New Leads",
      color: "bg-gray-100",
      leads: [], // empty initially
    },
    {
      id: "contacted",
      title: "Contacted",
      color: "bg-blue-100",
      leads: [],
    },
    {
      id: "proposal",
      title: "Proposal Sent",
      color: "bg-purple-100",
      leads: [],
    },
    {
      id: "payment",
      title: "Payment Link Sent",
      color: "bg-orange-100",
      leads: [],
    },
    {
      id: "received",
      title: "Payment Received",
      color: "bg-yellow-100",
      leads: [],
    },
    {
      id: "won",
      title: "Won",
      color: "bg-green-100",
      leads: [],
    },
  ]);

  // ✅ Fetch leads from backend
 // ✅ Fetch leads from backend and group by stage
useEffect(() => {
  const fetchLeads = async () => {
    try {
      const res = await axios.get(`${backend_url}/api/admin/all`);
      console.log("Fetched Leads:", res.data);
      if (res.data.success) {
        const leads = res.data.leads;

        // ✅ Group leads by their stage (fallback to "new" if null)
        const grouped = {
          new: [],
          contacted: [],
          proposal: [],
          payment: [],
          received: [],
          won: [],
        };

        leads.forEach((lead) => {
          const stage = lead.stage || "new"; // default if missing
          const formattedLead = {
            id: lead.id,
            name: lead.name,
            company: lead.source || "N/A",
            value: "₹0", // optional placeholder
            phone: lead.phone,
            email: lead.email,
            source: lead.source,
            status: lead.priority,
            assignedTo: lead.name?.[0]?.toUpperCase() || "U",
            created_at: lead.created_at,
            updated_by_name: lead.updated_by_name,
            updated_by_role: lead.updated_by_role,
          };

          if (grouped[stage]) grouped[stage].push(formattedLead);
          else grouped["new"].push(formattedLead);
        });
        console.log("Grouped Leads:", grouped);

        // ✅ Update columns dynamically
        setColumns((prev) =>
          prev.map((col) => ({
            ...col,
            leads: grouped[col.id] || [],
          }))
        );

        console.log("✅ Leads grouped by stage:", grouped);
      }
    } catch (err) {
      console.error("❌ Error fetching leads:", err);
    }
  };

  fetchLeads();
}, []);

useEffect(() => {
  const refreshOnFocus = () => {
    window.location.reload(); // or refetchLeads() if you make it a separate function
  };

  window.addEventListener("focus", refreshOnFocus);
  return () => window.removeEventListener("focus", refreshOnFocus);
}, []);




  // Stats
  const stats = useMemo(() => {
    const totalPipelineValue = columns.reduce((sum, column) => {
      return (
        sum +
        column.leads.reduce((colSum, lead) => {
          const value = parseInt(lead.value.replace(/[^\d]/g, "")) || 0;
          return colSum + value;
        }, 0)
      );
    }, 0);

    const totalDeals = columns.reduce(
      (sum, column) => sum + column.leads.length,
      0
    );
    const avgDealSize =
      totalDeals > 0 ? Math.round(totalPipelineValue / totalDeals) : 0;
    const wonThisMonth =
      columns.find((col) => col.id === "won")?.leads.length || 0;

    const formatCurrency = (value) => {
      if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
      if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
      return `₹${value}`;
    };

    const formatCompact = (value) => {
      if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
      if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
      return `₹${value}`;
    };

    return [
      {
        id: 1,
        title: "Total Pipeline Value",
        value: formatCurrency(totalPipelineValue),
      },
      { id: 2, title: "Total Deals", value: totalDeals },
      { id: 3, title: "Avg Deal Size", value: formatCompact(avgDealSize) },
      { id: 4, title: "Won This Month", value: wonThisMonth },
    ];
  }, [columns]);

  const handleDragStart = (lead, columnId) => {
    setDraggedLead(lead);
    setDraggedFromColumn(columnId);
  };

  const handleDrop = async (targetColumnId) => {
    if (!draggedLead || !draggedFromColumn) return;

    const sourceColumn = columns.find((col) => col.id === draggedFromColumn);
    const targetColumn = columns.find((col) => col.id === targetColumnId);
    if (!sourceColumn || !targetColumn) return;

    const sourceLeads = sourceColumn.leads.filter((l) => l.id !== draggedLead.id);
    const targetLeads = [...targetColumn.leads, draggedLead];

    // Update UI instantly
    setColumns(columns.map((col) => {
      if (col.id === draggedFromColumn) return { ...col, leads: sourceLeads };
      if (col.id === targetColumnId) return { ...col, leads: targetLeads };
      return col;
    }));

    // ✅ Get user from localStorage
    const user = JSON.parse(localStorage.getItem("user"));

    // ✅ Send user info to backend
    try {
      const res = await axios.put(`${backend_url}/api/admin/updateStage/${draggedLead.id}`, {
        stage: targetColumnId,
        updatedById: user.id,
        updatedByName: user.name,
        updatedByRole: user.role
      });

      if (res.data.success) {
        openPopup("success", "Lead Updated", `Moved to ${targetColumn.title} by ${user.role}`);
      } else {
        openPopup("failure", "Update Failed", res.data.message);
      }
    } catch (err) {
      console.error("❌ Error updating lead:", err);
      openPopup("failure", "Backend Error", "Failed to update lead stage");
    }

    setDraggedLead(null);
    setDraggedFromColumn(null);
  };



  const handleLeadClick = (lead, column) => {
    navigate(`/admin/lead-details/${lead.id}`, {
      state: { lead, column, fromPipeline: true },
    });
  };

  const handleAddDeal = (e) => {
    e.preventDefault();

    const errors = {};
    const success = {};

    if (newDeal.name.trim().length < 3)
      errors.name = "Name must be at least 3 characters";
    else success.name = "Looks good ✔";

    if (!newDeal.company.trim()) errors.company = "Company is required";
    else success.company = "Looks good ✔";

    if (!newDeal.value || Number(newDeal.value) <= 0)
      errors.value = "Value must be greater than 0";
    else success.value = "Valid value ✔";

    if (!/^[0-9]{10}$/.test(newDeal.phone))
      errors.phone = "Phone must be 10 digits";
    else success.phone = "Valid number ✔";

    setFormErrors(errors);
    setFormSuccess(success);

    if (Object.keys(errors).length > 0) {
      openPopup(
        "failure",
        "Validation Error",
        "Please fix the form errors before submitting."
      );
      return;
    }

    const finalLead = {
      id: Date.now().toString(),
      name: newDeal.name.trim(),
      company: newDeal.company.trim(),
      value: `₹${parseInt(newDeal.value).toLocaleString()}`,
      assignedTo: "K",
      phone: `+91 ${newDeal.phone}`,
      rawValue: parseInt(newDeal.value),
      timestamp: new Date().toISOString(),
    };

    setColumns((prev) =>
      prev.map((col) =>
        col.id === "new" ? { ...col, leads: [...col.leads, finalLead] } : col
      )
    );

    openPopup("success", "Deal Added", "Deal added successfully!");
    setShowAddDealModal(false);
    setNewDeal({ name: "", company: "", value: "", phone: "" });
    setFormErrors({});
    setFormSuccess({});
  };

  if (columns[0].leads.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading leads from server...
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 overflow-x-hidden">
      {/* ✅ POPUP */}
      <Popup
        open={popup.open}
        type={popup.type}
        title={popup.title}
        message={popup.message}
        onClose={closePopup}
      />

      {/* ✅ PAGE WRAPPER */}
      <div className="max-w-7xl mx-auto space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Pipeline
            </h1>
            <p className="text-gray-500 mt-1 text-sm sm:text-base">
              Manage deals through your sales pipeline
            </p>
          </div>

          {/* Actions */}
          {/* <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button
              className="rounded-xl flex w-full sm:w-auto items-center justify-center gap-2 border border-gray-400 px-4 py-2 hover:bg-gray-200 transition"
              onClick={() => setShowFilterPopover(!showFilterPopover)}
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
            <button
              className="bg-blue-600 flex w-full sm:w-auto items-center justify-center gap-2 text-white rounded-xl px-4 py-2 hover:bg-blue-700 transition"
              onClick={() => setShowAddDealModal(true)}
            >
              <Plus className="w-4 h-4" />
              Add Deal
            </button>
          </div> */}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-gray-200 shadow-sm bg-white"
            >
              <div className="p-4 sm:p-6">
                <p className="text-sm text-gray-500">{item.title}</p>
                <p className="text-xl sm:text-2xl font-semibold text-gray-900 mt-2">
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>


        {/* Pipeline Board */}
        <div className="w-full overflow-x-auto pb-4">
          <div className="flex gap-3 sm:gap-4 min-w-max">
            {columns.map((column) => (
              <div
                key={column.id}
                className="flex-shrink-0 w-[260px] sm:w-[300px] lg:w-[320px]"
              >
                <div className="rounded-2xl border border-gray-200 shadow-sm bg-white">
                  <div className={`${column.color} rounded-t-2xl p-4`}>
                    <div className="flex items-center justify-between">
                      <h1 className="text-sm sm:text-base font-semibold">
                        {column.title}
                      </h1>
                      <div className="rounded-lg border-gray-400 border h-6 w-8 text-center bg-white">
                        <p className="text-sm">{column.leads.length}</p>
                      </div>
                    </div>
                  </div>

                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(column.id)}
                    className="p-3 sm:p-4 space-y-3 min-h-[280px] sm:min-h-[380px]"
                  >
                    {column.leads.map((lead) => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={() => handleDragStart(lead, column.id)}
                        onDragEnd={() => {
                          setDraggedLead(null);
                          setDraggedFromColumn(null);
                        }}
                        onClick={() => handleLeadClick(lead, column)}
                        className="bg-white border border-gray-200 rounded-xl p-3 sm:p-4 cursor-pointer hover:shadow-md transition-all hover:border-blue-300 active:scale-[0.98]"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start gap-2 flex-1 min-w-0">
                            <GripVertical className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-gray-900 truncate">
                                {lead.name}
                              </h4>
                              <p className="text-xs text-gray-600 mt-1 truncate">
                                {lead.company}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                Last updated by: {lead.updated_by_name || "N/A"} ({lead.updated_by_role || "Unknown"})
                              </p>

                            </div>
                          </div>

                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-100 flex-shrink-0 flex items-center justify-center">
                            <span className="text-sm text-blue-600 font-medium">
                              {lead.assignedTo}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-900">
                            {lead.value}
                          </span>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    ))}

                    {column.leads.length === 0 && (
                      <div className="flex items-center justify-center h-32 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">
                        Drop leads here
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Deal Modal */}
        {showAddDealModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-3 sm:p-6">
            <div className="bg-white p-5 sm:p-6 rounded-2xl space-y-4 w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Add New Deal
                  </h2>
                  <p className="text-gray-500 text-sm">
                    Add a new deal to your pipeline.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddDealModal(false)}
                  className="text-gray-700 hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddDeal} className="space-y-4">
                {/* NAME */}
                <div>
                  <label className="text-sm font-medium flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Name
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 bg-gray-100 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newDeal.name}
                    onChange={(e) =>
                      setNewDeal({ ...newDeal, name: e.target.value })
                    }
                    placeholder="Enter lead name"
                  />
                  {formErrors.name && (
                    <p className="text-red-500 text-xs mt-1">
                      {formErrors.name}
                    </p>
                  )}
                  {!formErrors.name && formSuccess.name && (
                    <p className="text-green-600 text-xs mt-1">
                      {formSuccess.name}
                    </p>
                  )}
                </div>

                {/* COMPANY */}
                <div>
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    Company
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 bg-gray-100 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newDeal.company}
                    onChange={(e) =>
                      setNewDeal({ ...newDeal, company: e.target.value })
                    }
                    placeholder="Enter company name"
                  />
                  {formErrors.company && (
                    <p className="text-red-500 text-xs mt-1">
                      {formErrors.company}
                    </p>
                  )}
                  {!formErrors.company && formSuccess.company && (
                    <p className="text-green-600 text-xs mt-1">
                      {formSuccess.company}
                    </p>
                  )}
                </div>

                {/* VALUE */}
                <div>
                  <label className="text-sm font-medium flex items-center gap-2">
                    <IndianRupee className="w-4 h-4" />
                    Value
                  </label>
                  <input
                    type="number"
                    className="w-full p-2 bg-gray-100 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newDeal.value}
                    onChange={(e) =>
                      setNewDeal({ ...newDeal, value: e.target.value })
                    }
                    placeholder="Enter deal value"
                  />
                  {formErrors.value && (
                    <p className="text-red-500 text-xs mt-1">
                      {formErrors.value}
                    </p>
                  )}
                  {!formErrors.value && formSuccess.value && (
                    <p className="text-green-600 text-xs mt-1">
                      {formSuccess.value}
                    </p>
                  )}
                </div>

                {/* PHONE */}
                <div>
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone
                  </label>
                  <input
                    type="text"
                    maxLength="10"
                    className="w-full p-2 bg-gray-100 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newDeal.phone}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setNewDeal({ ...newDeal, phone: value });
                    }}
                    placeholder="Enter phone number"
                  />
                  {formErrors.phone && (
                    <p className="text-red-500 text-xs mt-1">
                      {formErrors.phone}
                    </p>
                  )}
                  {!formErrors.phone && formSuccess.phone && (
                    <p className="text-green-600 text-xs mt-1">
                      {formSuccess.phone}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddDealModal(false)}
                    className="px-4 py-2 border border-gray-300 hover:bg-gray-100 rounded-lg font-semibold flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-black text-white px-4 py-2 hover:bg-gray-800 rounded-lg font-semibold flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Deal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


