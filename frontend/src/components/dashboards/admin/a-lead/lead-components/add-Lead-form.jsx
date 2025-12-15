


// import React, { useState, useEffect } from "react";
// import { X, User, Phone, Mail, Globe, Star } from "lucide-react";
// import Popup from "../../../../commonpopup/popup"; // ✅ adjust path if needed
// import { backend_url } from "../../../../../config";

// const LeadForm = ({
//   isOpen,
//   onClose,
//   onSave,
//   editLead = null,
//   title = "Add New Lead",
//   description = "Enter the lead details below",
// }) => {
//   const [formData, setFormData] = useState({
//     name: "",
//     phone: "",
//     email: "",
//     source: "",
//     priority: "",
//     assignedTo: "Unassigned",
//     tl: "Unassigned",
//   });
//   const [errors, setErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // ✅ popup state
//   const [popupOpen, setPopupOpen] = useState(false);
//   const [popupType, setPopupType] = useState("success");
//   const [popupTitle, setPopupTitle] = useState("");
//   const [popupMessage, setPopupMessage] = useState("");

//   useEffect(() => {
//     if (editLead) {
//       setFormData(editLead);
//     } else {
//       setFormData({
//         name: "",
//         phone: "",
//         email: "",
//         source: "",
//         priority: "",
//         assignedTo: "Unassigned",
//         tl: "Unassigned",
//       });
//     }
//     setErrors({});
//     setIsSubmitting(false);
//     // close popup when form opens/closes or edit changes
//     setPopupOpen(false);
//   }, [editLead, isOpen]);

//   const validateForm = () => {
//     const newErrors = {};

//     if (!formData.name.trim()) newErrors.name = "Name is required";

//     if (!formData.phone.trim()) {
//       newErrors.phone = "Phone number is required";
//     } else if (!/^\+?[\d\s-()]{10,}$/.test(formData.phone)) {
//       newErrors.phone = "Please enter a valid phone number";
//     }

//     if (!formData.email.trim()) {
//       newErrors.email = "Email is required";
//     } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
//       newErrors.email = "Please enter a valid email address";
//     }

//     if (!formData.source) newErrors.source = "Source is required";
//     if (!formData.priority) newErrors.priority = "Priority is required";

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const openPopup = (type, t, m) => {
//     setPopupType(type);
//     setPopupTitle(t || "");
//     setPopupMessage(m || "");
//     setPopupOpen(true);
//   };

//   const closePopup = () => {
//     setPopupOpen(false);

  
//   };

//   const handleRetry = () => {
//     setPopupOpen(false);
//     // user can fix fields and submit again
//   };

 
// const handleSubmit = async (e) => {
//   e.preventDefault();
//   if (!validateForm()) return;

//   setIsSubmitting(true);
//   openPopup("waiting", "Please wait...", "Saving lead details...");

//   try {
//     // ✅ get logged-in user from localStorage
//     const user = JSON.parse(localStorage.getItem("user"));

//     // ✅ add user details to update payload
//     const leadData = {
//       ...formData,
//       status:
//         formData.priority.charAt(0).toUpperCase() +
//         formData.priority.slice(1),
//       lastContact: "Just now",
//       updated_by_id: user?.id,
//       updated_by_name: user?.name,
//       updated_by_role: user?.role,
//     };

//     // ✅ choose correct API route
//     const url = editLead
//       ? `${backend_url}/api/lead/update/${editLead.id}`
//       : `${backend_url}/api/lead/add`;

//     const method = editLead ? "PUT" : "POST";

//     const res = await fetch(url, {
//       method,
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(leadData),
//     });

//     const data = await res.json();

//     if (!data.success) throw new Error(data.message);

//     setIsSubmitting(false);
//     openPopup(
//       "success",
//       editLead ? "Lead Updated!" : "Lead Added!",
//       data.message
//     );

//     // ✅ optional: notify parent to refresh lead data
//     onSave?.(data.lead, !!editLead);

//     // ✅ close modal after short delay
//     setTimeout(() => {
//       setPopupOpen(false);
//       onClose?.();
//       setFormData({
//         name: "",
//         phone: "",
//         email: "",
//         source: "",
//         priority: "",
//         assignedTo: "Unassigned",
//         tl: "Unassigned",
//       });
//     }, 1000);
//   } catch (err) {
//     console.error("❌ Error:", err);
//     setIsSubmitting(false);
//     openPopup("failure", "Error Saving Lead", err.message || "Try again later");
//   }
// };


//   const handleChange = (field, value) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//     if (errors[field]) {
//       setErrors((prev) => ({ ...prev, [field]: "" }));
//     }
//   };

//   const getPriorityColor = (priority) => {
//     switch (priority) {
//       case "hot":
//         return "text-red-500 bg-red-50 border-red-200";
//       case "warm":
//         return "text-orange-500 bg-orange-50 border-orange-200";
//       case "cold":
//         return "text-blue-500 bg-blue-50 border-blue-200";
//       default:
//         return "text-gray-500 bg-gray-50 border-gray-200";
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <>
//       {/* ✅ Popup mounted at top-level so it overlays modal */}
//       <Popup
//         open={popupOpen}
//         type={popupType}
//         onClose={closePopup}
//         title={popupTitle}
//         message={popupMessage}
//         showRetry={popupType === "failure"}
//         onRetry={handleRetry}
//       />

//       <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50 animate-fadeIn">
//         <div className="bg-white rounded-2xl shadow-2xl w-[95vw] sm:max-w-md max-h-[90vh] overflow-y-auto transform animate-slideUp">
//           {/* Header */}
//           <div className="p-4 sm:p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-2xl">
//             <div className="flex items-start justify-between gap-3">
//               <div className="flex items-start space-x-3">
//                 <div className="p-2 bg-white rounded-xl shadow-sm shrink-0">
//                   <User className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                 </div>
//                 <div>
//                   <h2 className="text-lg sm:text-xl font-bold text-gray-900">
//                     {title}
//                   </h2>
//                   <p className="text-gray-600 text-xs sm:text-sm mt-1">
//                     {description}
//                   </p>
//                 </div>
//               </div>

//               <button
//                 onClick={onClose}
//                 className="p-2 hover:bg-white rounded-xl transition-all duration-200 hover:scale-110"
//               >
//                 <X className="w-5 h-5 text-gray-500" />
//               </button>
//             </div>
//           </div>

//           {/* Form */}
//           <form onSubmit={handleSubmit} noValidate>
//             <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
//               {/* Name */}
//               <div className="space-y-2">
//                 <label className="flex items-center text-sm font-semibold text-gray-700">
//                   <User className="w-4 h-4 mr-2 text-blue-500" />
//                   Full Name *
//                 </label>
//                 <input
//                   type="text"
//                   placeholder="Enter full name"
//                   value={formData.name}
//                   onChange={(e) => handleChange("name", e.target.value)}
//                   className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm sm:text-base ${
//                     errors.name
//                       ? "border-red-300 bg-red-50"
//                       : "border-gray-200 hover:border-gray-300"
//                   }`}
//                 />
//                 {errors.name && (
//                   <p className="text-red-500 text-xs mt-1">⚠️ {errors.name}</p>
//                 )}
//               </div>

//               {/* Phone */}
//               <div className="space-y-2">
//                 <label className="flex items-center text-sm font-semibold text-gray-700">
//                   <Phone className="w-4 h-4 mr-2 text-green-500" />
//                   Phone Number *
//                 </label>
//                 <input
//                   type="tel"
//                   placeholder="+91 98765 43210"
//                   value={formData.phone}
//                   onChange={(e) => handleChange("phone", e.target.value)}
//                   className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm sm:text-base ${
//                     errors.phone
//                       ? "border-red-300 bg-red-50"
//                       : "border-gray-200 hover:border-gray-300"
//                   }`}
//                 />
//                 {errors.phone && (
//                   <p className="text-red-500 text-xs mt-1">⚠️ {errors.phone}</p>
//                 )}
//               </div>

//               {/* Email */}
//               <div className="space-y-2">
//                 <label className="flex items-center text-sm font-semibold text-gray-700">
//                   <Mail className="w-4 h-4 mr-2 text-purple-500" />
//                   Email Address *
//                 </label>
//                 <input
//                   type="email"
//                   placeholder="email@example.com"
//                   value={formData.email}
//                   onChange={(e) => handleChange("email", e.target.value)}
//                   className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm sm:text-base ${
//                     errors.email
//                       ? "border-red-300 bg-red-50"
//                       : "border-gray-200 hover:border-gray-300"
//                   }`}
//                 />
//                 {errors.email && (
//                   <p className="text-red-500 text-xs mt-1">⚠️ {errors.email}</p>
//                 )}
//               </div>

//               {/* Source */}
//               <div className="space-y-2">
//                 <label className="flex items-center text-sm font-semibold text-gray-700">
//                   <Globe className="w-4 h-4 mr-2 text-orange-500" />
//                   Lead Source *
//                 </label>
//                 <select
//                   value={formData.source}
//                   onChange={(e) => handleChange("source", e.target.value)}
//                   className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 appearance-none bg-white text-sm sm:text-base ${
//                     errors.source
//                       ? "border-red-300 bg-red-50"
//                       : "border-gray-200 hover:border-gray-300"
//                   }`}
//                 >
//                   <option value="">Select source</option>
//                   <option value="Meta Ads">📱 Meta Ads</option>
//                   <option value="LinkedIn">💼 LinkedIn</option>
//                   <option value="Website">🌐 Website</option>
//                   <option value="Referral">👥 Referral</option>
//                   <option value="Cold Call">📞 Cold Call</option>
//                 </select>
//                 {errors.source && (
//                   <p className="text-red-500 text-xs mt-1">⚠️ {errors.source}</p>
//                 )}
//               </div>

//               {/* Priority */}
//               <div className="space-y-2">
//                 <label className="flex items-center text-sm font-semibold text-gray-700">
//                   <Star className="w-4 h-4 mr-2 text-yellow-500" />
//                   Priority Level *
//                 </label>

//                 <div className="grid grid-cols-3 gap-2 sm:gap-3">
//                   {["hot", "warm", "cold"].map((priority) => (
//                     <button
//                       key={priority}
//                       type="button"
//                       onClick={() => handleChange("priority", priority)}
//                       className={`p-2 sm:p-3 border-2 rounded-xl text-center transition-all duration-200 font-medium text-xs sm:text-sm ${
//                         formData.priority === priority
//                           ? getPriorityColor(priority) +
//                             " border-current scale-95 shadow-inner"
//                           : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
//                       }`}
//                     >
//                       <div className="flex flex-col items-center space-y-1">
//                         <span className="capitalize">{priority}</span>
//                         {priority === "hot" && (
//                           <div className="w-2 h-2 bg-red-500 rounded-full" />
//                         )}
//                         {priority === "warm" && (
//                           <div className="w-2 h-2 bg-orange-500 rounded-full" />
//                         )}
//                         {priority === "cold" && (
//                           <div className="w-2 h-2 bg-blue-500 rounded-full" />
//                         )}
//                       </div>
//                     </button>
//                   ))}
//                 </div>

//                 {errors.priority && (
//                   <p className="text-red-500 text-xs mt-1">
//                     ⚠️ {errors.priority}
//                   </p>
//                 )}
//               </div>
//             </div>

//             {/* Footer */}
//             <div className="p-4 sm:p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
//               <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
//                 <button
//                   type="button"
//                   onClick={onClose}
//                   disabled={isSubmitting}
//                   className="w-full sm:w-auto px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white hover:border-gray-400 transition-all duration-200 font-medium disabled:opacity-50"
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   type="submit"
//                   disabled={isSubmitting}
//                   className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
//                 >
//                   {isSubmitting ? (
//                     <>
//                       <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                       <span>Processing...</span>
//                     </>
//                   ) : (
//                     <>
//                       <User className="w-4 h-4" />
//                       <span>{editLead ? "Update Lead" : "Add Lead"}</span>
//                     </>
//                   )}
//                 </button>
//               </div>
//             </div>
//           </form>
//         </div>

//         {/* Animations */}
//         <style jsx>{`
//           @keyframes fadeIn {
//             from {
//               opacity: 0;
//             }
//             to {
//               opacity: 1;
//             }
//           }
//           @keyframes slideUp {
//             from {
//               opacity: 0;
//               transform: translateY(20px) scale(0.95);
//             }
//             to {
//               opacity: 1;
//               transform: translateY(0) scale(1);
//             }
//           }
//           .animate-fadeIn {
//             animation: fadeIn 0.3s ease-out;
//           }
//           .animate-slideUp {
//             animation: slideUp 0.4s ease-out;
//           }
//         `}</style>
//       </div>
//     </>
//   );
// };

// export default LeadForm;


// lead to update and add user form
import React, { useState, useEffect } from "react";
import { X, User, Phone, Mail, Globe, Star, Lock } from "lucide-react";
import Popup from "../../../../commonpopup/popup";

const LeadForm = ({
  isOpen,
  onClose,
  onSave,
  editLead = null,
  title = "Add New Lead",
  description = "Enter the lead details below",
}) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    source: "",
    priority: "",
    assignedTo: "Unassigned",
    tl: "Unassigned",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ✅ popup state
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState("success");
  const [popupTitle, setPopupTitle] = useState("");
  const [popupMessage, setPopupMessage] = useState("");

  useEffect(() => {
    if (editLead) {
      // In edit mode, set all fields from lead data
      setFormData(editLead);
    } else {
      // In add mode, reset form
      setFormData({
        name: "",
        phone: "",
        email: "",
        source: "",
        priority: "",
        assignedTo: "Unassigned",
        tl: "Unassigned",
      });
    }
    setErrors({});
    setIsSubmitting(false);
    setPopupOpen(false);
  }, [editLead, isOpen]);

  const validateForm = () => {
    const newErrors = {};

    if (!editLead) {
      // Only validate required fields in add mode
      if (!formData.name.trim()) newErrors.name = "Name is required";

      if (!formData.phone.trim()) {
        newErrors.phone = "Phone number is required";
      } else if (!/^\+?[\d\s-()]{10,}$/.test(formData.phone)) {
        newErrors.phone = "Please enter a valid phone number";
      }

      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Please enter a valid email address";
      }

      if (!formData.source) newErrors.source = "Source is required";
    }

    // Always validate priority (required in both add and edit modes)
    if (!formData.priority) newErrors.priority = "Priority is required";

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
      if (!editLead) {
        setFormData({
          name: "",
          phone: "",
          email: "",
          source: "",
          priority: "",
          assignedTo: "Unassigned",
          tl: "Unassigned",
        });
      }
      setErrors({});
    }
  };

  const handleRetry = () => {
    setPopupOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    openPopup("waiting", "Please wait...", editLead ? "Updating priority..." : "Saving lead details...");

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const leadData = {
        ...formData,
        status: formData.priority.charAt(0).toUpperCase() + formData.priority.slice(1),
        lastContact: "Just now",
      };

      if (editLead) {
        // In edit mode, only send updated priority
        leadData.id = editLead.id;
        // Keep original lead details (these are disabled in form)
        leadData.name = editLead.name;
        leadData.phone = editLead.phone;
        leadData.email = editLead.email;
        leadData.source = editLead.source;
      }

      await Promise.resolve(onSave(leadData, !!editLead));
      setIsSubmitting(false);

      openPopup(
        "success",
        editLead ? "Priority Updated!" : "Lead Added!",
        editLead
          ? "Lead priority has been updated successfully."
          : "New lead has been added successfully."
      );
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);

      openPopup(
        "failure",
        editLead ? "Update Failed" : "Unable to Save Lead",
        editLead
          ? "Something went wrong while updating priority. Please try again."
          : "Something went wrong while saving. Please try again."
      );
    }
  };

  const handleChange = (field, value) => {
    // In edit mode, only allow priority changes
    if (editLead && field !== "priority") {
      return;
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "hot":
        return "text-red-500 bg-red-50 border-red-200";
      case "warm":
        return "text-orange-500 bg-orange-50 border-orange-200";
      case "cold":
        return "text-blue-500 bg-blue-50 border-blue-200";
      default:
        return "text-gray-500 bg-gray-50 border-gray-200";
    }
  };

  if (!isOpen) return null;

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

      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50 animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-2xl w-[95vw] sm:max-w-md max-h-[90vh] overflow-y-auto transform animate-slideUp">
          {/* Header */}
          <div className={`p-4 sm:p-6 border-b border-gray-100 rounded-t-2xl ${
            editLead ? "bg-gradient-to-r from-purple-50 to-pink-50" : "bg-gradient-to-r from-blue-50 to-indigo-50"
          }`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start space-x-3">
                <div className={`p-2 bg-white rounded-xl shadow-sm shrink-0 ${
                  editLead ? "text-purple-600" : "text-blue-600"
                }`}>
                  {editLead ? <Star className="w-5 h-5 sm:w-6 sm:h-6" /> : <User className="w-5 h-5 sm:w-6 sm:h-6" />}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                    {title}
                  </h2>
                  <p className="text-gray-600 text-xs sm:text-sm mt-1">
                    {editLead 
                      ? "You can only update the priority level for this lead" 
                      : description
                    }
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 hover:bg-white rounded-xl transition-all duration-200 hover:scale-110"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
              {/* Name */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <User className="w-4 h-4 mr-2 text-blue-500" />
                  Full Name {!editLead && "*"}
                  {editLead && (
                    <Lock className="w-3 h-3 ml-2 text-gray-400" />
                  )}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    disabled={editLead}
                    className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 text-sm sm:text-base ${
                      editLead 
                        ? "bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed"
                        : errors.name
                        ? "border-red-300 bg-red-50 focus:ring-red-500"
                        : "border-gray-200 hover:border-gray-300 focus:ring-blue-500"
                    }`}
                  />
                  {editLead && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <Lock className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">⚠️ {errors.name}</p>
                )}
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Phone className="w-4 h-4 mr-2 text-green-500" />
                  Phone Number {!editLead && "*"}
                  {editLead && (
                    <Lock className="w-3 h-3 ml-2 text-gray-400" />
                  )}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    disabled={editLead}
                    className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 text-sm sm:text-base ${
                      editLead 
                        ? "bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed"
                        : errors.phone
                        ? "border-red-300 bg-red-50 focus:ring-red-500"
                        : "border-gray-200 hover:border-gray-300 focus:ring-blue-500"
                    }`}
                  />
                  {editLead && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <Lock className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1">⚠️ {errors.phone}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Mail className="w-4 h-4 mr-2 text-purple-500" />
                  Email Address {!editLead && "*"}
                  {editLead && (
                    <Lock className="w-3 h-3 ml-2 text-gray-400" />
                  )}
                </label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={formData.email}
                    style={{ textTransform: 'lowercase' }}
                    onChange={(e) => handleChange("email", e.target.value)}
                    disabled={editLead}
                    className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 text-sm sm:text-base ${
                      editLead 
                        ? "bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed"
                        : errors.email
                        ? "border-red-300 bg-red-50 focus:ring-red-500"
                        : "border-gray-200 hover:border-gray-300 focus:ring-blue-500"
                    }`}
                  />
                  {editLead && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <Lock className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">⚠️ {errors.email}</p>
                )}
              </div>

              {/* Source */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Globe className="w-4 h-4 mr-2 text-orange-500" />
                  Lead Source {!editLead && "*"}
                  {editLead && (
                    <Lock className="w-3 h-3 ml-2 text-gray-400" />
                  )}
                </label>
                <div className="relative">
                  <select
                    value={formData.source}
                    onChange={(e) => handleChange("source", e.target.value)}
                    disabled={editLead}
                    className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 appearance-none text-sm sm:text-base ${
                      editLead 
                        ? "bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed"
                        : errors.source
                        ? "border-red-300 bg-red-50 focus:ring-red-500"
                        : "bg-white border-gray-200 hover:border-gray-300 focus:ring-blue-500"
                    }`}
                  >
                    <option value="">Select source</option>
                    <option value="Meta Ads">📱 Meta Ads</option>
                    <option value="LinkedIn">💼 LinkedIn</option>
                    <option value="Website">🌐 Website</option>
                    <option value="Referral">👥 Referral</option>
                    <option value="Cold Call">📞 Cold Call</option>
                  </select>
                  {editLead && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                      <Lock className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>
                {errors.source && (
                  <p className="text-red-500 text-xs mt-1">⚠️ {errors.source}</p>
                )}
              </div>

              {/* Priority - Always editable */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Star className="w-4 h-4 mr-2 text-yellow-500" />
                  Priority Level *
                  {editLead && (
                    <span className="ml-2 text-xs font-normal text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                      Editable
                    </span>
                  )}
                </label>

                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {["hot", "warm", "cold"].map((priority) => (
                    <button
                      key={priority}
                      type="button"
                      onClick={() => handleChange("priority", priority)}
                      className={`p-2 sm:p-3 border-2 rounded-xl text-center transition-all duration-200 font-medium text-xs sm:text-sm ${
                        formData.priority === priority
                          ? getPriorityColor(priority) + " border-current scale-95 shadow-inner"
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      } ${editLead ? 'cursor-pointer' : ''}`}
                    >
                      <div className="flex flex-col items-center space-y-1">
                        <span className="capitalize">{priority}</span>
                        {priority === "hot" && (
                          <div className="w-2 h-2 bg-red-500 rounded-full" />
                        )}
                        {priority === "warm" && (
                          <div className="w-2 h-2 bg-orange-500 rounded-full" />
                        )}
                        {priority === "cold" && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {errors.priority && (
                  <p className="text-red-500 text-xs mt-1">
                    ⚠️ {errors.priority}
                  </p>
                )}
              </div>

              {/* Note about edit mode */}
              {editLead && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <div className="flex items-start gap-2">
                    <Lock className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-blue-800">Edit Mode</p>
                      <p className="text-xs text-blue-600 mt-1">
                        Only the Priority Level can be updated for existing leads. 
                        Contact details are locked to maintain data integrity.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
              <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white hover:border-gray-400 transition-all duration-200 font-medium disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full sm:w-auto px-6 py-3 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2 ${
                    editLead 
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>{editLead ? "Updating..." : "Processing..."}</span>
                    </>
                  ) : (
                    <>
                      {editLead ? <Star className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      <span>{editLead ? "Update Priority" : "Add Lead"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Animations */}
        <style jsx>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px) scale(0.95);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
          .animate-fadeIn {
            animation: fadeIn 0.3s ease-out;
          }
          .animate-slideUp {
            animation: slideUp 0.4s ease-out;
          }
        `}</style>
      </div>
    </>
  );
};

export default LeadForm;