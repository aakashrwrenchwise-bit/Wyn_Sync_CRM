import React, { useState, useEffect } from "react";
import {
  X,
  TrendingUp,
  User,
  Flag,
  FileText,
  Calendar,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Clock,
  MessageSquare,
  DollarSign,
  Trophy,
  Mail,
  Phone,
  Star,
} from "lucide-react";
import Popup from "../../../../commonpopup/popup";

export default function UpdateLead({ isOpen, onClose, lead, onUpdate }) {
  const [newStatus, setNewStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    status: true,
    priority: true,
    notes: true,
  });

  // ✅ popup state
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState("success");
  const [popupTitle, setPopupTitle] = useState("");
  const [popupMessage, setPopupMessage] = useState("");

  // Complete status options with consistent UI colors
  const statusOptions = [
    {
      value: "new",
      label: "New Lead",
      icon: <Star className="w-4 h-4" />,
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200",
      description: "Fresh lead, not contacted yet"
    },
    {
      value: "contacted",
      label: "Contacted",
      icon: <Phone className="w-4 h-4" />,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      border: "border-indigo-200",
      description: "Initial contact made"
    },
    {
      value: "interested",
      label: "Interested",
      icon: <MessageSquare className="w-4 h-4" />,
      color: "text-green-600",
      bg: "bg-green-50",
      border: "border-green-200",
      description: "Shown interest, needs follow-up"
    },
    {
      value: "proposal_sent",
      label: "Proposal Sent",
      icon: <FileText className="w-4 h-4" />,
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-200",
      description: "Proposal/quotation sent"
    },
    {
      value: "payment_link_sent",
      label: "Payment Link Sent",
      icon: <DollarSign className="w-4 h-4" />,
      color: "text-orange-600",
      bg: "bg-orange-50",
      border: "border-orange-200",
      description: "Payment link shared with client"
    },
    {
      value: "payment_received",
      label: "Payment Received",
      icon: <CheckCircle className="w-4 h-4" />,
      color: "text-teal-600",
      bg: "bg-teal-50",
      border: "border-teal-200",
      description: "Payment confirmed"
    },
    {
      value: "won",
      label: "Won",
      icon: <Trophy className="w-4 h-4" />,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      description: "Deal successfully closed"
    },
  ];

  const priorityOptions = [
    {
      value: "high",
      label: "High",
      color: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-200",
      icon: "🔥"
    },
    {
      value: "medium",
      label: "Medium",
      color: "text-yellow-600",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      icon: "⚡"
    },
    {
      value: "low",
      label: "Low",
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200",
      icon: "💧"
    },
  ];

  useEffect(() => {
    if (isOpen && lead) {
      // Set initial values from lead data if available
      setNewStatus(lead.status || "");
      setPriority(lead.priority || "");
      setNotes(lead.notes || "");
      setErrors({});
      setIsUpdating(false);
      setPopupOpen(false);
    }
  }, [isOpen, lead]);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors = {};
    if (!newStatus) newErrors.newStatus = "Please select a new status";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const openPopup = (type, t, m) => {
    setPopupType(type);
    setPopupTitle(t || "");
    setPopupMessage(m || "");
    setPopupOpen(true);
  };

  const closePopup = () => {
    setPopupOpen(false);
    if (popupType === "success") {
      onClose?.();
    }
  };

  const handleRetry = () => {
    setPopupOpen(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsUpdating(true);
    openPopup("waiting", "Please wait...", "Updating lead status...");

    const payload = {
      id: lead?.id,
      lead: lead?.name,
      newStatus,
      priority,
      notes,
      previousStatus: lead?.status || "",
      updatedAt: new Date().toISOString(),
      updatedBy: "Current User"
    };

    try {
      if (onUpdate) {
        await Promise.resolve(onUpdate(payload));
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1200));
      }

      setIsUpdating(false);
      const selectedStatus = statusOptions.find(opt => opt.value === newStatus);
      const statusLabel = selectedStatus ? selectedStatus.label : newStatus;

      openPopup(
        "success",
        "Lead Updated Successfully! 🎉",
        `${lead?.name || "Lead"} status has been updated to "${statusLabel}".`
      );
    } catch (err) {
      console.error(err);
      setIsUpdating(false);
      openPopup(
        "failure",
        "Update Failed",
        "Something went wrong while updating. Please try again."
      );
    }
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const getStatusIcon = (statusValue) => {
    const status = statusOptions.find(opt => opt.value === statusValue);
    return status ? status.icon : <Star className="w-4 h-4" />;
  };

  const getStatusColor = (statusValue) => {
    const status = statusOptions.find(opt => opt.value === statusValue);
    return status ? status.color : "text-gray-600";
  };

  const getStatusBg = (statusValue) => {
    const status = statusOptions.find(opt => opt.value === statusValue);
    return status ? status.bg : "bg-gray-50";
  };

  const getStatusBorder = (statusValue) => {
    const status = statusOptions.find(opt => opt.value === statusValue);
    return status ? status.border : "border-gray-200";
  };

  const getPriorityIcon = (priorityValue) => {
    const priority = priorityOptions.find(opt => opt.value === priorityValue);
    return priority ? priority.icon : "💧";
  };

  return (
    <>
      {/* ✅ Popup overlay */}
      <Popup
        open={popupOpen}
        type={popupType}
        onClose={closePopup}
        title={popupTitle}
        message={popupMessage}
        showRetry={popupType === "failure"}
        onRetry={handleRetry}
      />

      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 scale-100 flex flex-col max-h-[90vh]">

          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-t-2xl flex-shrink-0">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Update Lead Status</h2>
                  <p className="text-blue-100 text-sm mt-1">
                    Track progress and update lead information
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors duration-200"
              >
                <X className="w-5 h-5 text-white hover:text-gray-200" />
              </button>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Lead Information Card */}
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 border border-gray-200 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {lead?.name || "Lead Name"}
                  </h3>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date().toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-2">
                      {lead?.status && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusBg(lead.status)} ${getStatusColor(lead.status)} ${getStatusBorder(lead.status)}`}>
                          {getStatusIcon(lead.status)}
                          Current: {statusOptions.find(s => s.value === lead.status)?.label || lead.status}
                        </span>
                      )}
                      {lead?.priority && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityOptions.find(p => p.value === lead.priority)?.bg} ${priorityOptions.find(p => p.value === lead.priority)?.color} ${priorityOptions.find(p => p.value === lead.priority)?.border}`}>
                          {getPriorityIcon(lead.priority)} {lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-4">
              {/* Status Section */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleSection("status")}
                  className="w-full p-4 bg-gray-50 hover:bg-gray-100 transition-colors duration-200 flex justify-between items-center"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    New Status <span className="text-red-500">*</span>
                  </div>
                  {expandedSections.status ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </button>

                {expandedSections.status && (
                  <div className="p-4 space-y-3">
                    <div className="relative">
                      <select
                        className={`w-full p-3 pl-10 rounded-lg border-2 transition-all duration-200 bg-white appearance-none
                        ${errors.newStatus
                            ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                            : "border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                          }`}
                        value={newStatus}
                        onChange={(e) => {
                          setNewStatus(e.target.value);
                          if (errors.newStatus) setErrors({ ...errors, newStatus: "" });
                        }}
                      >
                        <option value="">Select new status</option>
                        {statusOptions.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        {getStatusIcon(newStatus)}
                      </div>
                    </div>

                    {newStatus && (
                      <div className={`p-3 rounded-lg border ${getStatusBg(newStatus)} ${getStatusBorder(newStatus)}`}>
                        <div className="flex items-center gap-2">
                          <span className={getStatusColor(newStatus)}>
                            {getStatusIcon(newStatus)}
                          </span>
                          <p className={`text-sm font-medium ${getStatusColor(newStatus)}`}>
                            {statusOptions.find(s => s.value === newStatus)?.label}
                          </p>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {statusOptions.find(s => s.value === newStatus)?.description}
                        </p>
                      </div>
                    )}

                    {errors.newStatus && (
                      <p className="text-red-500 text-sm flex items-center gap-1">
                        <X className="w-4 h-4" />
                        {errors.newStatus}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Priority Section */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleSection("priority")}
                  className="w-full p-4 bg-gray-50 hover:bg-gray-100 transition-colors duration-200 flex justify-between items-center"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    Priority Level
                  </div>
                  {expandedSections.priority ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </button>

                {expandedSections.priority && (
                  <div className="p-4 space-y-3">
                    <select
                      className="w-full p-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 bg-white"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      <option value="">Select priority (optional)</option>
                      {priorityOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.icon} {option.label} Priority
                        </option>
                      ))}
                    </select>

                    {priority && (
                      <div className={`p-3 rounded-lg border text-center ${priorityOptions.find(p => p.value === priority)?.bg} ${priorityOptions.find(p => p.value === priority)?.border}`}>
                        <span className={`text-lg ${priorityOptions.find(p => p.value === priority)?.color}`}>
                          {priorityOptions.find(p => p.value === priority)?.icon}
                        </span>
                        <p className={`font-medium mt-1 ${priorityOptions.find(p => p.value === priority)?.color}`}>
                          {priorityOptions.find(p => p.value === priority)?.label} Priority
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          {priority === 'high' ? 'Requires immediate attention' :
                            priority === 'medium' ? 'Handle within 24-48 hours' :
                              'Can be addressed when available'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Notes Section */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleSection("notes")}
                  className="w-full p-4 bg-gray-50 hover:bg-gray-100 transition-colors duration-200 flex justify-between items-center"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Update Notes
                  </div>
                  {expandedSections.notes ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </button>

                {expandedSections.notes && (
                  <div className="p-4 space-y-3">
                    <div className="relative">
                      <textarea
                        className="w-full p-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 bg-white resize-none"
                        placeholder="Add reason for status change, next steps, or important notes..."
                        rows="4"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        maxLength={500}
                      />
                      <div className="absolute bottom-2 right-2">
                        <span className={`text-xs px-2 py-1 rounded ${notes.length >= 450 ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-gray-50 text-gray-700 border border-gray-200'}`}>
                          {notes.length}/500
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      <p>💡 Tips: Mention key discussion points, next action items, or specific requirements.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 border-t border-gray-200 p-6 bg-white rounded-b-2xl">
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 active:scale-95 transition-all duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isUpdating || !newStatus}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 active:scale-95 transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    Update Status
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}