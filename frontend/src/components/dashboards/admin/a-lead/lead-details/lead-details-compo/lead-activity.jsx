// import React from "react";
// import {
//   Phone,
//   Mail,
//   MessageSquare,
//   Tag,
// } from 'lucide-react';
// export default function LeadActivity() {
//     const activities = [
//         {
//             type: 'call',
//             title: 'Outbound Call',
//             time: '2 hours ago',
//             description: 'Discussed product features. Customer showed interest in premium plan.',
//             duration: '8:32',
//         },
//         {
//             type: 'email',
//             title: 'Email Sent',
//             time: '1 day ago',
//             description: 'Sent product brochure and pricing details',
//             status: 'Opened',
//         },
//         {
//             type: 'whatsapp',
//             title: 'WhatsApp Message',
//             time: '2 days ago',
//             description: 'Initial greeting and introduction',
//             status: 'Read',
//         },
//         {
//             type: 'note',
//             title: 'Note Added',
//             time: '3 days ago',
//             description: 'Lead qualified - High intent, budget confirmed',
//             author: 'Karthik',
//         },
//     ];
//     return (
//         <>
//             <div className="space-y-4">
//                 {activities.map((activity, index) => (
//                     <div key={index} className="flex gap-4 pb-4 border-b last:border-0">
//                         <div
//                             className={`w-10 h-10 rounded-lg flex items-center justifyz-center flex-shrink-0 ${activity.type === 'call'
//                                 ? 'bg-green-50 text-green-600'
//                                 : activity.type === 'email'
//                                     ? 'bg-blue-50 text-blue-600'
//                                     : activity.type === 'whatsapp'
//                                         ? 'bg-green-50 text-green-600'
//                                         : 'bg-gray-50 text-gray-600'
//                                 }`}
//                         >
//                             {activity.type === 'call' && <Phone className="w-5 h-5" />}
//                             {activity.type === 'email' && <Mail className="w-5 h-5" />}
//                             {activity.type === 'whatsapp' && <MessageSquare className="w-5 h-5" />}
//                             {activity.type === 'note' && <Tag className="w-5 h-5" />}
//                         </div>
//                         <div className="flex-1">
//                             <div className="flex flex-col sm:flex-row sm:items-start justify-between">
//                                 <div>
//                                     <p className="text-sm font-medium text-gray-900">{activity.title}</p>
//                                     <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
//                                 </div>
//                                 {activity.duration && (
//                                     <span className="inline-block px-2 py-1 border border-gray-300 rounded-lg text-xs mt-2 sm:mt-0">
//                                         {activity.duration}
//                                     </span>
//                                 )}
//                                 {activity.status && (
//                                     <span className="inline-block px-2 py-1 bg-green-50 text-green-600 rounded-lg text-xs mt-2 sm:mt-0">
//                                         {activity.status}
//                                     </span>
//                                 )}
//                             </div>
//                             <p className="text-sm text-gray-600 mt-2">{activity.description}</p>
//                         </div>
//                     </div>
//                 ))}
//             </div>
//         </>
//     )
// }







import React, { useState, useEffect } from "react";
import {
    Phone,
    Mail,
    MessageSquare,
    Tag,
    Clock,
    Calendar,
    CheckCircle,
    XCircle,
    PlayCircle,
    Loader2,
} from 'lucide-react';
// import { backend_url } from "../../../../../config";
import axios from "axios";

export default function LeadActivity({ leadId, openPopup }) {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedType, setSelectedType] = useState("all");
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    // Fetch activities from backend
    const fetchActivities = async (pageNum = 1, reset = false) => {
        try {
            if (pageNum === 1) setLoading(true);
            else setIsLoadingMore(true);

            const response = await axios.get(`${backend_url}/api/activities/lead/${leadId}`, {
                params: {
                    page: pageNum,
                    limit: 10,
                    type: selectedType !== "all" ? selectedType : undefined
                },
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = response.data;

            if (reset) {
                setActivities(data.activities || []);
            } else {
                setActivities(prev => [...prev, ...(data.activities || [])]);
            }

            setHasMore(data.hasMore || false);
            setError(null);
        } catch (err) {
            console.error("Error fetching activities:", err);
            setError("Failed to load activities");

            // For demo/fallback, you might want to show static data
            // setActivities(getDemoActivities());
        } finally {
            setLoading(false);
            setIsLoadingMore(false);
        }
    };

    useEffect(() => {
        if (leadId) {
            setPage(1);
            fetchActivities(1, true);
        }
    }, [leadId, selectedType]);

    const loadMore = () => {
        if (!hasMore || isLoadingMore) return;
        const nextPage = page + 1;
        setPage(nextPage);
        fetchActivities(nextPage);
    };

    const handleDeleteActivity = async (activityId) => {
        if (!window.confirm("Are you sure you want to delete this activity?")) return;

        try {
            await axios.delete(`${backend_url}/api/activities/${activityId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            setActivities(prev => prev.filter(activity => activity.id !== activityId));
            openPopup("success", "Activity Deleted", "Activity has been deleted successfully");
        } catch (err) {
            console.error("Error deleting activity:", err);
            openPopup("error", "Delete Failed", "Failed to delete activity");
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);

        if (diffInHours < 1) {
            return `${Math.floor(diffInHours * 60)} minutes ago`;
        } else if (diffInHours < 24) {
            return `${Math.floor(diffInHours)} hours ago`;
        } else if (diffInHours < 168) {
            return `${Math.floor(diffInHours / 24)} days ago`;
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
        }
    };

    const getActivityIcon = (type) => {
        switch (type) {
            case 'call': return <Phone className="w-4 h-4" />;
            case 'email': return <Mail className="w-4 h-4" />;
            case 'whatsapp': return <MessageSquare className="w-4 h-4" />;
            case 'meeting': return <Calendar className="w-4 h-4" />;
            case 'task': return <CheckCircle className="w-4 h-4" />;
            default: return <Tag className="w-4 h-4" />;
        }
    };

    const getActivityColor = (type) => {
        switch (type) {
            case 'call': return 'bg-blue-50 text-blue-600 border-blue-200';
            case 'email': return 'bg-purple-50 text-purple-600 border-purple-200';
            case 'whatsapp': return 'bg-green-50 text-green-600 border-green-200';
            case 'meeting': return 'bg-orange-50 text-orange-600 border-orange-200';
            case 'task': return 'bg-indigo-50 text-indigo-600 border-indigo-200';
            case 'note': return 'bg-gray-50 text-gray-600 border-gray-200';
            default: return 'bg-gray-50 text-gray-600 border-gray-200';
        }
    };

    const getStatusBadge = (status, type) => {
        if (!status) return null;

        let bgColor, textColor, icon;

        switch (status.toLowerCase()) {
            case 'completed':
            case 'success':
            case 'read':
            case 'opened':
                bgColor = 'bg-green-50';
                textColor = 'text-green-700';
                icon = <CheckCircle className="w-3 h-3 mr-1" />;
                break;
            case 'failed':
            case 'unread':
            case 'bounced':
                bgColor = 'bg-red-50';
                textColor = 'text-red-700';
                icon = <XCircle className="w-3 h-3 mr-1" />;
                break;
            case 'pending':
            case 'scheduled':
                bgColor = 'bg-yellow-50';
                textColor = 'text-yellow-700';
                icon = <Clock className="w-3 h-3 mr-1" />;
                break;
            case 'in-progress':
                bgColor = 'bg-blue-50';
                textColor = 'text-blue-700';
                icon = <PlayCircle className="w-3 h-3 mr-1" />;
                break;
            default:
                bgColor = 'bg-gray-50';
                textColor = 'text-gray-700';
                icon = null;
        }

        return (
            <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${bgColor} ${textColor}`}>
                {icon}
                {status}
            </span>
        );
    };

    const activityTypes = [
        { value: "all", label: "All Activities" },
        { value: "call", label: "Calls" },
        { value: "email", label: "Emails" },
        { value: "whatsapp", label: "WhatsApp" },
        { value: "meeting", label: "Meetings" },
        { value: "task", label: "Tasks" },
        { value: "note", label: "Notes" },
    ];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600">Loading activities...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-8">
                <div className="text-red-600 mb-2">Error: {error}</div>
                <button
                    onClick={() => fetchActivities(1, true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Filter Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">Activities</h3>
                    <p className="text-sm text-gray-500">Track all interactions with this lead</p>
                </div>

                <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-600">Filter by:</label>
                    <select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        {activityTypes.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Activities List */}
            {activities.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                    <div className="text-gray-400 mb-2">No activities found</div>
                    <p className="text-sm text-gray-500">Start by making a call, sending an email, or adding a note</p>
                </div>
            ) : (
                <>
                    <div className="space-y-4">
                        {activities.map((activity) => (
                            <div
                                key={activity.id}
                                className={`border-l-4 ${getActivityColor(activity.type).split(' ')[2]} rounded-r-lg bg-white border border-gray-200 p-4 hover:shadow-sm transition-shadow`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start space-x-3">
                                        <div className={`mt-1 p-2 rounded-lg ${getActivityColor(activity.type).split(' ')[0]}`}>
                                            {getActivityIcon(activity.type)}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex flex-col sm:flex-row sm:items-start justify-between">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {activity.title}
                                                        {activity.author && (
                                                            <span className="ml-2 text-xs text-gray-500">by {activity.author}</span>
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {formatDate(activity.createdAt || activity.time)}
                                                        {activity.duration && (
                                                            <span className="ml-2">
                                                                • Duration: {activity.duration}
                                                            </span>
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                                                    {activity.status && getStatusBadge(activity.status, activity.type)}
                                                    {activity.priority && (
                                                        <span className={`px-2 py-1 rounded-md text-xs ${activity.priority === 'high'
                                                                ? 'bg-red-50 text-red-700'
                                                                : activity.priority === 'medium'
                                                                    ? 'bg-yellow-50 text-yellow-700'
                                                                    : 'bg-blue-50 text-blue-700'
                                                            }`}>
                                                            {activity.priority}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <p className="text-sm text-gray-600 mt-2">{activity.description}</p>

                                            {/* Additional details */}
                                            {(activity.notes || activity.followUpDate || activity.attachments) && (
                                                <div className="mt-3 pt-3 border-t border-gray-100">
                                                    {activity.notes && (
                                                        <p className="text-xs text-gray-500 mb-2">{activity.notes}</p>
                                                    )}

                                                    {activity.followUpDate && (
                                                        <div className="flex items-center text-xs text-gray-500 mb-1">
                                                            <Clock className="w-3 h-3 mr-1" />
                                                            Follow-up: {new Date(activity.followUpDate).toLocaleDateString()}
                                                        </div>
                                                    )}

                                                    {activity.attachments && activity.attachments.length > 0 && (
                                                        <div className="mt-2">
                                                            <p className="text-xs text-gray-500 mb-1">Attachments:</p>
                                                            <div className="flex flex-wrap gap-1">
                                                                {activity.attachments.map((file, idx) => (
                                                                    <a
                                                                        key={idx}
                                                                        href={file.url}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="text-xs text-blue-600 hover:text-blue-800 underline"
                                                                    >
                                                                        {file.name}
                                                                    </a>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Action buttons */}
                                            <div className="flex justify-end mt-3 space-x-2">
                                                {activity.recordingUrl && (
                                                    <a
                                                        href={activity.recordingUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-blue-600 hover:text-blue-800"
                                                    >
                                                        View Recording
                                                    </a>
                                                )}

                                                {activity.type === 'call' && activity.callLogId && (
                                                    <button
                                                        onClick={() => console.log('View call log:', activity.callLogId)}
                                                        className="text-xs text-gray-600 hover:text-gray-800"
                                                    >
                                                        View Log
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => handleDeleteActivity(activity.id)}
                                                    className="text-xs text-red-600 hover:text-red-800"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Load More Button */}
                    {hasMore && (
                        <div className="text-center mt-6">
                            <button
                                onClick={loadMore}
                                disabled={isLoadingMore}
                                className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoadingMore ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                                        Loading...
                                    </>
                                ) : (
                                    'Load More Activities'
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}