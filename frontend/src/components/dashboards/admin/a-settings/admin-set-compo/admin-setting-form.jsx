import React, { useState, useEffect } from 'react';
import { X, Key, User, Mail, Shield, BadgeCheck, Eye, EyeOff } from 'lucide-react';
import Popup from '../../../../commonpopup/popup'; // Adjust path as needed
import axios from "axios";

const AddUserForm = ({ onClose, onAddUser }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Sales Executive',
    status: 'active',
    reportsTo: '' // New field for reporting manager/team lead
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ✅ Popup state
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState('success');
  const [popupTitle, setPopupTitle] = useState('');
  const [popupMessage, setPopupMessage] = useState('');
  const [leaders, setLeaders] = useState([])

  useEffect(() => {
    axios.get(`http://localhost:5000/api/users/leaders`)
      .then(res => {
        setLeaders(res.data.leaders);
      });
  }, []);

  // Get available leaders based on selected role
  const getAvailableLeaders = () => {
    switch (formData.role) {
      case 'Sales Executive':
        // Sales Executive reports to Team Lead
        return leaders.filter(user => user.role === 'Team Lead');

      case 'Team Lead':
        // Team Lead reports to Manager
        return leaders.filter(user => user.role === 'Manager');

      case 'Manager':
        // Manager reports to CTO, COO, CEO
        return leaders.filter(user =>
          user.role === 'CTO' || user.role === 'COO' || user.role === 'CEO' || user.role === 'Admin'
        );

      default:
        return [];
    }
  };

  const availableLeaders = getAvailableLeaders();

  // Reset form when component mounts
  useEffect(() => {
    resetForm();
  }, []);

  // Reset reportsTo when role changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      reportsTo: ''
    }));
  }, [formData.role]);

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'Sales Executive',
      status: 'active',
      reportsTo: ''
    });
    setErrors({});
    setIsSubmitting(false);
    setShowPassword(false);
    setPopupOpen(false);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.role) newErrors.role = 'Role is required';

    // Validate reportsTo based on role
    if (['Sales Executive', 'Team Lead', 'Manager'].includes(formData.role)) {
      if (!formData.reportsTo?.id) {
        const leaderType = formData.role === 'Sales Executive'
          ? 'Team Lead'
          : formData.role === 'Team Lead'
            ? 'Manager'
            : 'CTO/COO/CEO/Admin';
        newErrors.reportsTo = `Please select a ${leaderType}`;
      }


    }
    console.log(formData)
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const openPopup = (type, t, m) => {
    setPopupType(type);
    setPopupTitle(t || '');
    setPopupMessage(m || '');
    setPopupOpen(true);
  };

  const closePopup = () => {
    setPopupOpen(false);

    if (popupType === 'success') {
      onClose?.();
      resetForm();
    }
  };

  const handleRetry = () => {
    setPopupOpen(false);
  };





  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate basic fields
    if (!formData.name || !formData.email || !formData.password) {
      alert("Please fill all fields");
      return;
    }

    // Generate backend payload
    let payload = {
  name: formData.name,
  email: formData.email,
  password: formData.password,
  role: formData.role,
  status: formData.status,
  reports_to: formData.reportsTo?.id || null
};


   

    try {
      const res = await fetch("http://localhost:5000/api/users/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        alert("User added successfully!");
        resetForm();
        onClose();
      } else {
        alert(data.message || "User creation failed");
      }

    } catch (error) {
      alert("Server error");
      console.error(error);
    }
  };


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleRoleChange = (role) => {
    setFormData(prev => ({
      ...prev,
      role,
      reportsTo: '' // Reset reportsTo when role changes
    }));
    if (errors.role) {
      setErrors(prev => ({ ...prev, role: '' }));
    }
    if (errors.reportsTo) {
      setErrors(prev => ({ ...prev, reportsTo: '' }));
    }
  };

  const handleStatusChange = (status) => {
    setFormData(prev => ({ ...prev, status }));
  };

  const handleReportsToChange = (leader) => {
    setFormData(prev => ({
      ...prev,
      reportsTo: leader // store full leader object
    }));
  };



  const getRoleColor = (role) => {
    switch (role) {
      case 'CEO':
      case 'CTO':
      case 'COO':
      case 'Admin':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'Manager':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'Team Lead':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'Sales Executive':
        return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getReportingLabel = () => {
    switch (formData.role) {
      case 'Sales Executive':
        return 'Team Lead';
      case 'Team Lead':
        return 'Manager';
      case 'Manager':
        return 'CTO/COO/CEO/Admin';
      default:
        return 'Reports To';
    }
  };

  const getLeaderCardColor = (leaderRole) => {
    switch (leaderRole) {
      case 'Manager':
        return 'border-blue-200 bg-blue-50 hover:bg-blue-100';
      case 'Team Lead':
        return 'border-green-200 bg-green-50 hover:bg-green-100';
      case 'CEO':
      case 'CTO':
      case 'COO':
      case 'Admin':
        return 'border-purple-200 bg-purple-50 hover:bg-purple-100';
      default:
        return 'border-gray-200 bg-gray-50 hover:bg-gray-100';
    }
  };

  // Get roles to display in selection
  const getRolesToDisplay = () => {
    return ['Sales Executive', 'Team Lead', 'Manager'];
  };

  return (
    <>
      <Popup
        open={popupOpen}
        type={popupType}
        onClose={closePopup}
        title={popupTitle}
        message={popupMessage}
        showRetry={popupType === 'failure'}
        onRetry={handleRetry}
      />

      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50 animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-2xl w-[95vw] sm:max-w-md max-h-[90vh] overflow-y-auto transform animate-slideUp">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-white rounded-xl shadow-sm shrink-0">
                  <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                    Add New User
                  </h2>
                  <p className="text-gray-600 text-xs sm:text-sm mt-1">
                    Enter user details below to create a new account
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 hover:bg-white rounded-xl transition-all duration-200 hover:scale-110"
                disabled={isSubmitting}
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
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm sm:text-base ${errors.name
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">⚠ {errors.name}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Mail className="w-4 h-4 mr-2 text-purple-500" />
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="user@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  style={{ textTransform: 'lowercase' }}
                  className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm sm:text-base ${errors.email
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">⚠ {errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Key className="w-4 h-4 mr-2 text-green-500" />
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Enter password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm sm:text-base pr-10 ${errors.password
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">⚠ {errors.password}</p>
                )}
                <p className="text-gray-500 text-xs mt-1">
                  Password must be at least 6 characters
                </p>
              </div>

              {/* Role Selection */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  <Shield className="w-4 h-4 mr-2 text-orange-500" />
                  User Role *
                </label>

                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {getRolesToDisplay().map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleRoleChange(role)}
                      className={`p-3 border-2 rounded-xl text-center transition-all duration-200 font-medium text-sm ${formData.role === role
                        ? `${getRoleColor(role)} border-current scale-95 shadow-inner`
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex  gap-2 items-center justify-center space-y-1">
                        <span>{role}</span>
                        {formData.role === role && (
                          <BadgeCheck className="w-4 h-4 text-current" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {errors.role && (
                  <p className="text-red-500 text-xs mt-1">⚠ {errors.role}</p>
                )}
              </div>

              {/* Reports To Section (Conditional) */}
              {(formData.role === 'Sales Executive' || formData.role === 'Team Lead' || formData.role === 'Manager') && (
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-semibold text-gray-700">
                    <User className="w-4 h-4 mr-2 text-amber-500" />
                    report to *
                  </label>

                  {/* Selected Leader Display */}
                  {formData.reportsTo && (
                    <div className="p-3 bg-blue-50 border-2 border-blue-200 rounded-xl mb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                            {formData.reportsTo.name.charAt(0)}
                          </div>

                          <div>
                            <p className="font-medium text-gray-800">{formData.reportsTo.name}</p>
                            <p className="text-xs text-gray-600">{formData.reportsTo.role}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, reportsTo: '' }))}
                          className="p-1 text-gray-500 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Available Leaders Grid */}
                  {availableLeaders.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto p-1">
                      {availableLeaders.map((leader) => {
                        const isSelected = formData.reportsTo?.id === leader.id;
                        return (
                          <button
                            key={leader.id}
                            type="button"
                            onClick={() => handleReportsToChange(leader)}
                            className={`p-3 border-2 rounded-xl text-left transition-all duration-200 ${isSelected
                              ? 'ring-2 ring-blue-500 ring-offset-1 transform scale-[0.98]'
                              : ''
                              } ${getLeaderCardColor(leader.role)}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${leader.role === 'Manager'
                                ? 'bg-blue-100 text-blue-600'
                                : leader.role === 'Team Lead'
                                  ? 'bg-green-100 text-green-600'
                                  : 'bg-purple-100 text-purple-600'
                                }`}>
                                <span className="text-xs font-bold">
                                  {leader.name.charAt(0)}
                                </span>
                              </div>
                              <div className="flex-1">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="font-medium text-gray-800">{leader.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className={`text-xs px-2 py-0.5 rounded-full ${leader.role === 'Manager'
                                        ? 'bg-blue-100 text-blue-600'
                                        : leader.role === 'Team Lead'
                                          ? 'bg-green-100 text-green-600'
                                          : 'bg-purple-100 text-purple-600'
                                        }`}>
                                        {leader.role}
                                      </span>
                                      {leader.reportsTo && (
                                        <span className="text-xs text-gray-500">
                                          → Reports to {leader.reportsTo}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {isSelected && (
                                    <BadgeCheck className="w-4 h-4 text-blue-500" />
                                  )}
                                </div>
                                <p className="text-xs text-gray-500 mt-1 truncate">{leader.email}</p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-xl text-center">
                      <p className="text-gray-500 text-sm">
                        No {getReportingLabel().toLowerCase()} available.
                      </p>
                      <p className="text-gray-400 text-xs mt-1">
                        Please create a {getReportingLabel()} first.
                      </p>
                    </div>
                  )}

                  {errors.reportsTo && (
                    <p className="text-red-500 text-xs mt-1">⚠ {errors.reportsTo}</p>
                  )}
                </div>
              )}

              {/* Status */}
              <div className="space-y-2">
                <label className="flex items-center text-sm font-semibold text-gray-700">
                  Status
                </label>
                <div className="flex gap-3">
                  {['active', 'inactive'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => handleStatusChange(status)}
                      className={`flex-1 p-3 border-2 rounded-xl text-center transition-all duration-200 font-medium capitalize ${formData.status === status
                        ? status === 'active'
                          ? 'text-green-600 bg-green-50 border-green-500 shadow-inner'
                          : 'text-gray-600 bg-gray-50 border-gray-500 shadow-inner'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                    >
                      {status === 'active' ? '✅ Active' : '⏸ Inactive'}
                    </button>
                  ))}
                </div>
              </div>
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
                  disabled={isSubmitting ||
                    ((formData.role === 'Sales Executive' || formData.role === 'Team Lead' || formData.role === 'Manager') &&
                      availableLeaders.length === 0)}
                  className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4" />
                      <span>Create User</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Animations */}
        <style>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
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

export default AddUserForm;