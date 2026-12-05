import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../services/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import "../styles/Files.css";

import {
  ArrowLeft,
  Upload,
  FileText,
  FileCode,
  Image,
  File,
  Download,
  Trash2,
  Search,
  FolderOpen,
  X,
  Eye,
} from "lucide-react";

function Files() {
  const { id } = useParams();

  const [files, setFiles] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [aiExplanation, setAiExplanation] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (selectedFile?.url) {
        URL.revokeObjectURL(selectedFile.url);
      }
    };
  }, [selectedFile]);

  const getFileType = (file) => {
    const extension = file.name.split(".").pop().toLowerCase();

    if (["png", "jpg", "jpeg", "gif", "webp"].includes(extension)) {
      return "Image";
    }

    if (
      ["js", "jsx", "ts", "tsx", "py", "html", "css", "json"].includes(
        extension,
      )
    ) {
      return "Code";
    }

    if (["pdf", "doc", "docx", "txt", "md"].includes(extension)) {
      return "Document";
    }

    return "Other";
  };

  const getFileIcon = (type) => {
    if (type === "Image") return <Image size={21} />;
    if (type === "Code") return <FileCode size={21} />;
    if (type === "Document") return <FileText size={21} />;
    return <File size={21} />;
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const response = await API.get(`/projects/${id}/files`);

        const formattedFiles = response.data.files.map((file) => ({
          id: file._id,
          name: file.originalName,
          type: getFileType({ name: file.originalName }),
          size: formatSize(file.size),
          date: new Date(file.createdAt).toLocaleDateString(),
          mimeType: file.mimeType,
          url: null,
        }));

        setFiles(formattedFiles);
      } catch (error) {
        console.error("Error fetching files:", error);
        setMessage("Failed to load files");
      }
    };

    if (id) {
      fetchFiles();
    }
  }, [id]);

  const uploadFiles = async (event) => {
    const selectedFiles = Array.from(event.target.files);

    if (selectedFiles.length === 0) return;

    try {
      for (const file of selectedFiles) {
        const formData = new FormData();

        formData.append("file", file);

        await API.post(`/projects/${id}/files`, formData);
      }

      // Fetch updated files from MongoDB
      const response = await API.get(`/projects/${id}/files`);

      const formattedFiles = response.data.files.map((file) => ({
        id: file._id,
        name: file.originalName,
        type: getFileType({ name: file.originalName }),
        size: formatSize(file.size),
        date: new Date(file.createdAt).toLocaleDateString(),
        mimeType: file.mimeType,
        url: null,
      }));

      setFiles(formattedFiles);
      setMessage("Files uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error);

      setMessage(error.response?.data?.message || "Failed to upload files");
    } finally {
      event.target.value = "";
    }
  };

  const deleteFile = async (fileId) => {
    try {
      await API.delete(`/projects/${id}/files/${fileId}`);

      setFiles((prevFiles) => prevFiles.filter((file) => file.id !== fileId));

      if (selectedFile?.id === fileId) {
        setSelectedFile(null);
      }

      setMessage("File deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);

      setMessage(error.response?.data?.message || "Failed to delete file");
    }
  };

  const downloadFile = async (file) => {
    try {
      const response = await API.get(
        `/projects/${id}/files/${file.id}/download`,
        {
          responseType: "blob",
        },
      );

      const url = URL.createObjectURL(response.data);

      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
      setMessage("Failed to download file");
    }
  };

  const previewFile = async (file) => {
    try {
      const response = await API.get(
        `/projects/${id}/files/${file.id}/download`,
        {
          responseType: "blob",
        },
      );

      const url = URL.createObjectURL(response.data);

      const updatedFile = {
        ...file,
        url,
      };

      setPreviewText("");

      if (
        file.mimeType?.startsWith("text/") ||
        ["js", "jsx", "ts", "tsx", "py", "html", "css", "json", "md"].includes(
          file.name.split(".").pop().toLowerCase(),
        )
      ) {
        const text = await response.data.text();
        setPreviewText(text);
      }

      setSelectedFile(updatedFile);
    } catch (error) {
      console.error("Preview error:", error);
      setMessage("Failed to preview file");
    }
  };

  const explainCode = async () => {
    if (!previewText.trim()) {
      setMessage("No code available to explain.");
      return;
    }

    try {
      setAiLoading(true);
      setAiExplanation("");

      const response = await API.post("/gemini/explain", {
        text: previewText,
      });

      setAiExplanation(response.data.result);
    } catch (error) {
      console.error("Gemini explanation error:", error);

      setMessage(
        error.response?.data?.message || "Failed to generate code explanation.",
      );
    } finally {
      setAiLoading(false);
    }
  };

  const filteredFiles = files.filter((file) => {
    const matchesSearch = file.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter = filter === "All" || file.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="files-page">
      {/* Sidebar */}
      <aside className="files-sidebar">
        <Link to={`/project/${id}`} className="files-back">
          <ArrowLeft size={18} />
          Back to Project
        </Link>

        <div className="files-brand">
          <div className="files-logo">C</div>
          <span>CollabSphere</span>
        </div>

        <div className="files-sidebar-content">
          <p className="files-sidebar-label">PROJECT WORKSPACE</p>

          <div className="files-sidebar-item active">
            <FolderOpen size={18} />
            Project Files
          </div>

          <p className="files-project-id">Project ID: {id}</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="files-main">
        <header className="files-header">
          <div>
            <p className="files-breadcrumb">Project / Files</p>
            <h1>File Management</h1>
            <p className="files-subtitle">
              Manage and organize all your project files.
            </p>
          </div>

          <label className="files-upload-btn">
            <Upload size={18} />
            Upload Files
            <input type="file" multiple hidden onChange={uploadFiles} />
          </label>
        </header>

        {message && <p className="files-message">{message}</p>}

        {/* Statistics */}
        <div className="files-stats">
          <div className="files-stat-card">
            <File size={22} />
            <div>
              <h2>{files.length}</h2>
              <p>Total Files</p>
            </div>
          </div>

          <div className="files-stat-card">
            <Image size={22} />
            <div>
              <h2>{files.filter((f) => f.type === "Image").length}</h2>
              <p>Images</p>
            </div>
          </div>

          <div className="files-stat-card">
            <FileCode size={22} />
            <div>
              <h2>{files.filter((f) => f.type === "Code").length}</h2>
              <p>Code Files</p>
            </div>
          </div>

          <div className="files-stat-card">
            <FileText size={22} />
            <div>
              <h2>{files.filter((f) => f.type === "Document").length}</h2>
              <p>Documents</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="files-toolbar">
          <div className="files-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Files</option>
            <option value="Image">Images</option>
            <option value="Code">Code</option>
            <option value="Document">Documents</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Files List */}
        <section className="files-container">
          <div className="files-section-heading">
            <h2>Project Files</h2>
            <span>{filteredFiles.length} files</span>
          </div>

          {filteredFiles.length === 0 ? (
            <div className="files-empty">
              <FolderOpen size={45} />
              <h3>No files found</h3>
              <p>Upload your first project file to get started.</p>
            </div>
          ) : (
            <div className="files-list">
              {filteredFiles.map((file) => (
                <div className="files-item" key={file.id}>
                  <div className="files-item-icon">
                    {getFileIcon(file.type)}
                  </div>

                  <div className="files-item-info">
                    <h3>{file.name}</h3>
                    <p>
                      {file.type} · {file.size} · {file.date}
                    </p>
                  </div>

                  <div className="files-item-actions">
                    <button title="Preview" onClick={() => previewFile(file)}>
                      <Eye size={17} />
                    </button>

                    <button title="Download" onClick={() => downloadFile(file)}>
                      <Download size={17} />
                    </button>

                    <button title="Delete" onClick={() => deleteFile(file.id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Preview Modal */}
        {selectedFile && (
          <div className="files-modal-overlay">
            <div className="files-modal">
              <div className="files-modal-header">
                <h2>{selectedFile.name}</h2>

                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewText("");
                  }}
                >
                  <X size={21} />
                </button>
              </div>

              <div className="files-modal-body">
                <div className="files-preview">
                  {selectedFile.mimeType?.startsWith("image/") ? (
                    <img
                      src={selectedFile.url}
                      alt={selectedFile.name}
                      className="file-preview-image"
                    />
                  ) : selectedFile.mimeType === "application/pdf" ? (
                    <iframe
                      src={selectedFile.url}
                      title={selectedFile.name}
                      className="file-preview-iframe"
                    />
                  ) : (
                    <pre className="file-preview-text">
                      {previewText || "Preview is not available for this file."}
                    </pre>
                  )}
                </div>

                {aiExplanation && (
                  <div className="ai-explanation">
                    <h3>Gemini Code Explanation</h3>

                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {aiExplanation}
                    </ReactMarkdown>
                  </div>
                )}

                <div className="files-modal-footer">
                  {selectedFile.type === "Code" && (
                    <button onClick={explainCode} disabled={aiLoading}>
                      {aiLoading ? "Explaining..." : "Explain with AI"}
                    </button>
                  )}

                  <button onClick={() => downloadFile(selectedFile)}>
                    <Download size={17} />
                    Download
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Files;
