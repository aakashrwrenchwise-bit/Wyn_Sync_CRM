import React, { useState, useEffect } from "react";
import AddNoteModal from "../../lead-components/add-notes";
import axios from "axios";

export default function LeadNotes({ lead, initialNotes = [] }) {
    const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
    const [notes, setNotes] = useState(initialNotes);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch notes for the lead
    const fetchNotes = async () => {
        if (!lead?.id) return;
        
        try {
            setIsLoading(true);
            setError(null);
            const response = await axios.get(`http://localhost:5000/api/notes/${lead.id}`);
            setNotes(response.data);
        } catch (error) {
            console.error("Error fetching notes:", error);
            setError("Failed to load notes. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch notes on component mount or when lead changes
    useEffect(() => {
        if (lead?.id) {
            fetchNotes();
        } else {
            setNotes([]);
        }
    }, [lead?.id]);

    // Handle adding note from modal
    const handleAddNote = async (newNote) => {
        try {
            setError(null);
            // Prepare note data for backend
            const noteData = {
                leadId: lead.id,
                leadName: lead.name,
                category: newNote.category,
                note: newNote.note,
                author: newNote.author || "Current User",
            };

            // Send to backend
            const response = await axios.post("http://localhost:5000/api/notes", noteData);
            
            // Update local state with response from backend
            // PostgreSQL returns 'id' (lowercase) as the primary key
            setNotes(prev => [response.data, ...prev]);
            setIsAddNoteModalOpen(false);
            
            // Show success message (optional)
            console.log("Note added successfully!");
            console.log(response.data);
        } catch (error) {
            console.error("Error adding note:", error);
            setError("Failed to save note. Please try again.");
        }
    };

    // Handle deleting a note
    const handleDeleteNote = async (noteId) => {
        if (!window.confirm("Are you sure you want to delete this note?")) {
            return;
        }

        try {
            setError(null);
            await axios.delete(`http://localhost:5000/api/notes/${noteId}`);
            // PostgreSQL uses 'id' field
            setNotes(prev => prev.filter(note => note.id !== noteId));
        } catch (error) {
            console.error("Error deleting note:", error);
            setError("Failed to delete note. Please try again.");
        }
    };

    // Format date for display
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 60) {
            return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
            return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
        } else if (diffDays < 7) {
            return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
        }
    };

    return (
        <>
            <div className="space-y-4">
                {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-600 text-sm">{error}</p>
                    </div>
                )}

                {isLoading ? (
                    <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <p className="mt-2 text-gray-600">Loading notes...</p>
                    </div>
                ) : (
                    <>
                        {notes.map((note) => (
                            <div key={note.id} className="p-4 bg-gray-50 rounded-lg group relative">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-gray-900">{note.lead_name}</span>
                                        {note.category && note.category !== 'General' && (
                                            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                                                {note.category}
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-gray-500">
                                        {formatDate(note.created_at)}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 whitespace-pre-wrap">{note.note}</p>
                                <button
                                    onClick={() => handleDeleteNote(note.id)}
                                    className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                    title="Delete note"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                        
                        {notes.length === 0 && !isLoading && (
                            <div className="text-center py-8 text-gray-500">
                                <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.801 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.801 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                                </svg>
                                <p>No notes yet. Add your first note!</p>
                            </div>
                        )}
                    </>
                )}
                
                <div className="pt-4 border-t">
                    <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-500">
                            {notes.length} note{notes.length !== 1 ? 's' : ''}
                        </div>
                        <button 
                            onClick={() => setIsAddNoteModalOpen(true)}
                            disabled={!lead?.id || isLoading}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add New Note
                        </button>
                    </div>
                </div>
            </div>
            
            <AddNoteModal
                isOpen={isAddNoteModalOpen}
                onClose={() => setIsAddNoteModalOpen(false)}
                lead={lead}
                onNoteAdded={handleAddNote}
            />
        </>
    );
}