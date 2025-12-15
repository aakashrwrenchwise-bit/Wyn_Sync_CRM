import React, { useState, useEffect } from "react";
import {
  X,
  TrendingUp,
  User,
  Calendar,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  MessageSquare,
  DollarSign,
  Trophy,
  Phone,
  Star,
} from "lucide-react";
import Popup from "../../../../commonpopup/popup";
import { backend_url } from "../../../../../config";

export default function UpdateLead({ isOpen, onClose, lead, onUpdate }) {
  const [stage, setStage] = useState("");
  const [priority, setPriority] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    status: true,
    priority: true,
    notes: true,
  });

  // Popup state
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState("success");
  const [popupTitle, setPopupTitle] = useState("");
  const [popupMessage, setPopupMessage] = useState("");

  // Status options (these are your stage options)
  const statusOptions = [
    { value: "new", label: "New", icon: <Star className="w-4 h-4" /> },
    { value: "contacted", label: "Contacted", icon: <Phone className="w-4 h-4" /> },
    { value: "payment", label: "Payment", icon: <DollarSign className="w-4 h-4" /> },
    { value: "proposal", label: "Proposal", icon: <MessageSquare className="w-4 h-4" /> },
    { value: "received", label: "Received", icon: <CheckCircle className="w-4 h-4" /> },
    { value: "won", label: "Won", icon: <Trophy className="w-4 h-4" /> }
  ];

  // Priority options
  const priorityOptions = [
    {
      value: "hot",
      label: "Hot",
      color: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-200",
      icon: "🔥"
    },
    {
      value: "warm",
      label: "Warm",
      color: "text-orange-600",
      bg: "bg-orange-50",
      border: "border-orange-200",
      icon: "🌡️"
    },
    {
      value: "cold",
      label: "Cold",
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200",
      icon: "❄️"
    }
  ];

  useEffect(() => {
    if (isOpen && lead) {
      // Set initial values from lead data
      // Use lead.stage for the status field (which is "stage" in your data)
      setStage(lead.stage || "");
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
    if (!stage) newErrors.stage = "Please select a new status";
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

    try {
      // Prepare payload - use 'stage' as the new status value
      const payload = {
        stage: stage, // This is the key value you want to send
        priority: priority,
        notes: notes || "",
        reason: notes || "Status updated",
        previousStatus: lead?.stage || "", // Use lead.stage as previous value
        updated_by_id: getCurrentUserId(),
        updated_by_name: getCurrentUserName(),
        updated_by_role: getCurrentUserRole()
      };

      console.log("Update Payload:", payload);
      console.log("Lead ID:", lead.id);

      // Call backend API - adjust endpoint based on your backend
      const token = localStorage.getItem('token');
      const response = await fetch(`${backend_url}/api/leads/${lead.id}/update-stage`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Update failed');
      }

      // Update successful
      setIsUpdating(false);

      // Call parent callback to refresh lead data
      if (onUpdate) {
        onUpdate(data.lead);
      }

      const selectedStatus = statusOptions.find(opt => opt.value === stage);
      const statusLabel = selectedStatus ? selectedStatus.label : stage;

      openPopup(
        "success",
        "Lead Updated Successfully! 🎉",
        `${lead?.name || "Lead"} stage has been updated to "${statusLabel}".`
      );

      // Close modal after successful update
      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err) {
      console.error("Update error:", err);
      setIsUpdating(false);
      openPopup(
        "failure",
        "Update Failed",
        err.message || "Something went wrong while updating. Please try again."
      );
    }
  };

  // Helper functions to get current user info
  const getCurrentUserId = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.id || "current_user_id";
  };

  const getCurrentUserName = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.name || "Current User";
  };

  const getCurrentUserRole = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.role || "User";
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
    // Map status values to colors
    switch (statusValue) {
      case 'new': return 'text-blue-600';
      case 'contacted': return 'text-indigo-600';
      case 'payment': return 'text-orange-600';
      case 'proposal': return 'text-purple-600';
      case 'received': return 'text-green-600';
      case 'won': return 'text-emerald-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBg = (statusValue) => {
    // Map status values to background colors
    switch (statusValue) {
      case 'new': return 'bg-blue-50';
      case 'contacted': return 'bg-indigo-50';
      case 'payment': return 'bg-orange-50';
      case 'proposal': return 'bg-purple-50';
      case 'received': return 'bg-green-50';
      case 'won': return 'bg-emerald-50';
      default: return 'bg-gray-50';
    }
  };

  const getStatusBorder = (statusValue) => {
    // Map status values to border colors
    switch (statusValue) {
      case 'new': return 'border-blue-200';
      case 'contacted': return 'border-indigo-200';
      case 'payment': return 'border-orange-200';
      case 'proposal': return 'border-purple-200';
      case 'received': return 'border-green-200';
      case 'won': return 'border-emerald-200';
      default: return 'border-gray-200';
    }
  };

  const getPriorityIcon = (priorityValue) => {
    const priorityOpt = priorityOptions.find(opt => opt.value === priorityValue);
    return priorityOpt ? priorityOpt.icon : "❄️";
  };

  const getPriorityColor = (priorityValue) => {
    const priorityOpt = priorityOptions.find(opt => opt.value === priorityValue);
    return priorityOpt ? priorityOpt.color : "text-gray-600";
  };

  const getPriorityBg = (priorityValue) => {
    const priorityOpt = priorityOptions.find(opt => opt.value === priorityValue);
    return priorityOpt ? priorityOpt.bg : "bg-gray-50";
  };

  return (
    <>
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
                  <div className="flex  flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(lead?.created_at || Date.now()).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-2 ml-15">
                      {lead?.priority && (
                        <span className={`px-2 py-1 flex gap-3 rounded-full text-xs font-medium ${getPriorityBg(lead.priority)} ${getPriorityColor(lead.priority)} border`}>
                          {getStatusIcon(lead.status)}
                          {getPriorityIcon(lead.priority)}{lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    <span>Assigned to: {lead?.assignedTo || "Not Assigned"}</span>
                    {lead?.source && <span className="ml-3">Source: {lead.source}</span>}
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
                        ${errors.stage
                            ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200"
                            : "border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                          }`}
                        value={stage}
                        onChange={(e) => {
                          setStage(e.target.value);
                          if (errors.stage) setErrors({ ...errors, stage: "" });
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
                        {getStatusIcon(stage)}
                      </div>
                    </div>

                    {stage && (
                      <div className={`p-3 rounded-lg border ${getStatusBg(stage)} ${getStatusBorder(stage)}`}>
                        <div className="flex items-center gap-2">
                          <span className={getStatusColor(stage)}>
                            {getStatusIcon(stage)}
                          </span>
                          <p className={`text-sm font-medium ${getStatusColor(stage)}`}>
                            {statusOptions.find(s => s.value === stage)?.label}
                          </p>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {stage === 'new' ? 'Fresh lead, not contacted yet' :
                            stage === 'contacted' ? 'Initial contact made' :
                              stage === 'payment' ? 'Payment link shared with client' :
                                stage === 'proposal' ? 'Proposal/quotation sent' :
                                  stage === 'received' ? 'Payment confirmed' :
                                    'Deal successfully closed'}
                        </p>
                      </div>
                    )}

                    {errors.stage && (
                      <p className="text-red-500 text-sm flex items-center gap-1">
                        <X className="w-4 h-4" />
                        {errors.stage}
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
                          {priority === 'hot' ? 'Requires immediate attention' :
                            priority === 'warm' ? 'Needs nurturing and follow-up' :
                              'Low engagement, long-term nurture'}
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
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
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
                disabled={isUpdating || !stage}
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