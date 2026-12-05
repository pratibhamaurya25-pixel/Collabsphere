import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../services/api";
import "../styles/Notes.css";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  ArrowLeft,
  Plus,
  Search,
  FileText,
  Bold,
  Italic,
  Heading,
  List,
  ListOrdered,
  Code,
  Code2,
  Eye,
  Edit3,
  Save,
  Trash2,
  Clock,
  FolderKanban,
  Sparkles,
} from "lucide-react";

function Notes() {
  const { id } = useParams();

  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [activeView, setActiveView] = useState("edit");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [suggestionResult, setSuggestionResult] = useState("");

  // Fetch notes
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true);

        const response = await API.get(`/projects/${id}/notes`);
        const fetchedNotes = response.data.notes || [];

        setNotes(fetchedNotes);

        if (fetchedNotes.length > 0) {
          setSelectedNoteId(fetchedNotes[0]._id);
          setTitle(fetchedNotes[0].title);
          setContent(fetchedNotes[0].content);
        } else {
          setSelectedNoteId(null);
          setTitle("");
          setContent("");
        }
      } catch (error) {
        console.error("Error fetching notes:", error);
        setMessage(error.response?.data?.message || "Failed to load notes.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, [id]);

  // Create a new note
  const createNote = () => {
    setSelectedNoteId(null);
    setTitle("");
    setContent("");
    setActiveView("edit");
    setMessage("");
  };

  // Save note
  const saveNote = async () => {
    if (!title.trim()) {
      setMessage("Please enter a note title.");
      return;
    }

    if (!content.trim()) {
      setMessage("Please write something in your note.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      let response;

      if (selectedNoteId) {
        response = await API.put(`/projects/${id}/notes/${selectedNoteId}`, {
          title: title.trim(),
          content,
        });
      } else {
        response = await API.post(`/projects/${id}/notes`, {
          title: title.trim(),
          content,
        });
      }

      const savedNote = response.data.note;

      setNotes((previousNotes) => {
        const exists = previousNotes.some((note) => note._id === savedNote._id);

        if (exists) {
          return previousNotes.map((note) =>
            note._id === savedNote._id ? savedNote : note,
          );
        }

        return [savedNote, ...previousNotes];
      });

      setSelectedNoteId(savedNote._id);
      setTitle(savedNote.title);
      setContent(savedNote.content);
      setMessage("Note saved successfully!");
    } catch (error) {
      console.error("Error saving note:", error);
      setMessage(error.response?.data?.message || "Failed to save note.");
    } finally {
      setSaving(false);
    }
  };

  // Open an existing note
  const openNote = (note) => {
    setSelectedNoteId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setActiveView("edit");
    setMessage("");
  };

  // Delete note
  const deleteNote = async () => {
    if (!selectedNoteId) {
      createNote();
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this note?",
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setMessage("");

      await API.delete(`/projects/${id}/notes/${selectedNoteId}`);

      const updatedNotes = notes.filter((note) => note._id !== selectedNoteId);

      setNotes(updatedNotes);

      if (updatedNotes.length > 0) {
        openNote(updatedNotes[0]);
      } else {
        createNote();
      }

      setMessage("Note deleted successfully!");
    } catch (error) {
      console.error("Error deleting note:", error);
      setMessage(error.response?.data?.message || "Failed to delete note.");
    } finally {
      setDeleting(false);
    }
  };

  const handleExplain = async () => {
    if (!content.trim()) {
      setMessage("Please write some content first.");
      return;
    }

    try {
      setAiLoading(true);
      setAiResult("");
      setMessage("");

      const response = await API.post("/gemini/explain", {
        text: content,
      });

      setAiResult(response.data.result);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to explain content.");
    } finally {
      setAiLoading(false);
    }
  };

  // Suggest improvements using Gemini
  const handleSuggestImprovements = async () => {
    if (!content.trim()) {
      setMessage("Please write some content first.");
      return;
    }

    try {
      setSuggestionLoading(true);
      setSuggestionResult("");
      setMessage("");

      const prompt = `
      Review the following project note and suggest improvements.

      Focus on:
      - Grammar and spelling
      - Clarity and readability
      - Content organization and structure
      - Missing important information
      - Technical accuracy, where applicable

      Give specific, actionable suggestions.
      Organize your response using Markdown headings and bullet points.
      Do not rewrite the entire note.

      Note Title: ${title}

      Note Content:
      ${content}
    `;

      const response = await API.post("/gemini/explain", {
        text: prompt,
      });

      setSuggestionResult(response.data.result);
    } catch (error) {
      console.error("Suggestion error:", error);

      setMessage(
        error.response?.data?.message ||
          "Failed to generate improvement suggestions.",
      );
    } finally {
      setSuggestionLoading(false);
    }
  };

  // Insert Markdown formatting
  const insertMarkdown = (before, after = "") => {
    const textarea = document.getElementById("notes-editor");

    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const selectedText = content.substring(start, end);
    const replacement = before + (selectedText || "text") + after;

    const updatedContent =
      content.substring(0, start) + replacement + content.substring(end);

    setContent(updatedContent);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + (selectedText || "text").length,
      );
    });
  };

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="notes-page">
        <p style={{ textAlign: "center", padding: "50px" }}>
          Loading project notes...
        </p>
      </div>
    );
  }

  return (
    <div className="notes-page">
      <main className="notes-layout">
        {/* Sidebar */}
        <aside className="notes-sidebar">
          {/* Back to Project and Brand */}
          <div className="notes-sidebar-top">
            <Link to={`/project/${id}`} className="notes-back-link">
              <ArrowLeft size={17} />
              Back to Project
            </Link>

            <Link to="/" className="notes-brand">
              <div className="notes-brand-icon">
                <Code2 size={21} />
              </div>
              <span>
                Collab<span className="notes-brand-highlight">Sphere</span>
              </span>
            </Link>
          </div>

          <div className="notes-sidebar-heading">
            <div>
              <h2>Project Notes</h2>
              <p>{notes.length} notes available</p>
            </div>

            <button
              className="notes-add-btn"
              onClick={createNote}
              title="Create new note"
            >
              <Plus size={19} />
            </button>
          </div>

          <div className="notes-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="notes-list">
            {filteredNotes.length > 0 ? (
              filteredNotes.map((note) => (
                <button
                  key={note._id}
                  className={`notes-list-item ${
                    selectedNoteId === note._id ? "selected" : ""
                  }`}
                  onClick={() => openNote(note)}
                >
                  <FileText size={18} />

                  <div>
                    <h3>{note.title}</h3>
                    <p>{new Date(note.updatedAt).toLocaleString()}</p>
                  </div>
                </button>
              ))
            ) : (
              <div className="notes-empty-sidebar">
                <FileText size={27} />
                <p>No notes found</p>
              </div>
            )}
          </div>

          <div className="notes-sidebar-footer">
            <FolderKanban size={16} />
            <span>Project #{id}</span>
          </div>
        </aside>

        {/* Main Editor */}
        <section className="notes-workspace">
          <div className="notes-page-heading">
            <div>
              <span className="notes-breadcrumb">
                WORKSPACE / PROJECT NOTES
              </span>
              <h1>Documentation</h1>
              <p>Write, organize and manage your project notes.</p>
            </div>

            <button
              className="notes-save-btn"
              onClick={saveNote}
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Note"}
            </button>
          </div>

          <div className="notes-editor-card">
            <input
              className="notes-title-input"
              type="text"
              placeholder="Enter your note title..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setMessage("");
              }}
            />

            <div className="notes-editor-toolbar">
              <div className="notes-toolbar-group">
                <button title="Bold" onClick={() => insertMarkdown("**", "**")}>
                  <Bold size={17} />
                </button>

                <button title="Italic" onClick={() => insertMarkdown("*", "*")}>
                  <Italic size={17} />
                </button>

                <button title="Heading" onClick={() => insertMarkdown("## ")}>
                  <Heading size={17} />
                </button>

                <button
                  title="Bullet list"
                  onClick={() => insertMarkdown("- ")}
                >
                  <List size={17} />
                </button>

                <button
                  title="Numbered list"
                  onClick={() => insertMarkdown("1. ")}
                >
                  <ListOrdered size={17} />
                </button>

                <button title="Code" onClick={() => insertMarkdown("`", "`")}>
                  <Code size={17} />
                </button>
              </div>

              <div className="notes-view-buttons">
                <button
                  className={activeView === "edit" ? "active" : ""}
                  onClick={() => setActiveView("edit")}
                >
                  <Edit3 size={15} />
                  Write
                </button>

                <button
                  className={activeView === "preview" ? "active" : ""}
                  onClick={() => setActiveView("preview")}
                >
                  <Eye size={15} />
                  Preview
                </button>

                <button
                  className="ai-explain-btn"
                  onClick={handleExplain}
                  disabled={aiLoading}
                >
                  <Sparkles size={16} />
                  {aiLoading ? "Explaining..." : "Explain with AI"}
                </button>

                <button
                  className="ai-explain-btn"
                  onClick={handleSuggestImprovements}
                  disabled={suggestionLoading}
                >
                  <Sparkles size={16} />
                  {suggestionLoading ? "Reviewing..." : "Suggest Improvements"}
                </button>
              </div>
            </div>

            {activeView === "edit" ? (
              <textarea
                id="notes-editor"
                className="notes-textarea"
                placeholder={`Start writing your documentation...

# Project Overview

Write about your project here.

## Features

- Feature one
- Feature two

## Technologies

- React
- Node.js
- MongoDB`}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setMessage("");
                }}
              />
            ) : (
              <div className="notes-preview">
                {content.trim() ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {content}
                  </ReactMarkdown>
                ) : (
                  <p className="notes-preview-empty">
                    Nothing to preview. Start writing your note first.
                  </p>
                )}
              </div>
            )}

            <div className="notes-editor-footer">
              <span>
                <Clock size={14} />
                {content.length} characters
              </span>

              <div>
                {message && <span className="notes-message">{message}</span>}
              </div>

              <button
                className="notes-delete-btn"
                onClick={deleteNote}
                disabled={deleting}
                title="Delete note"
              >
                <Trash2 size={15} />
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>

          {/* AI Explanation Result */}
          {aiResult && (
            <div className="ai-result">
              <h3>
                <Sparkles size={18} />
                AI Explanation
              </h3>

              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {aiResult}
              </ReactMarkdown>
            </div>
          )}

          {/* AI Improvement Suggestions */}
          {suggestionResult && (
            <div className="ai-result ai-suggestion-result">
              <h3>
                <Sparkles size={18} />
                AI Improvement Suggestions
              </h3>

              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {suggestionResult}
              </ReactMarkdown>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Notes;
