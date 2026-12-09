import React, { useEffect, useState, useRef } from 'react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, formatFileSize } from '../utils/formatters';

export const UploadPDF = () => {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/documents/');
      setDocuments(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch documents.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadFile = async (file) => {
    setError('');
    
    // Check if file is PDF
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF documents are supported.');
      return;
    }

    // Check size limit (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File size must be less than 10MB.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const response = await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        },
      });

      setDocuments((prevDocs) => [response.data, ...prevDocs]);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload document.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleUploadFile(e.target.files[0]);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      setDocuments(documents.filter((doc) => doc.id !== id));
    } catch (err) {
      setError('Failed to delete document.');
    }
  };

  const startRename = (doc) => {
    setEditingId(doc.id);
    setEditName(doc.filename.replace('.pdf', ''));
  };

  const handleRenameSubmit = async (id) => {
    if (!editName.trim()) return;
    try {
      const response = await api.patch(`/documents/${id}/rename`, {
        new_name: editName.trim(),
      });
      setDocuments(documents.map((doc) => (doc.id === id ? response.data : doc)));
      setEditingId(null);
    } catch (err) {
      setError('Failed to rename document.');
    }
  };

  return (
    <div className="space-y-8 animate-page-enter">
      {/* Upload Box Area */}
      <div className="bg-card border border-border rounded-2xl p-8 shadow-md">
        <h2 className="text-lg font-bold text-text-primary mb-2 text-left">Upload Notes & Textbooks</h2>
        <p className="text-sm text-muted mb-6 text-left font-semibold">
          Upload PDF resources (up to 10MB) to enable smart summarization and context retrieval.
        </p>

        {error && (
          <div className="mb-4 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
            <span>⚠️</span> <span>{error}</span>
          </div>
        )}

        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
          className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
            dragActive
              ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
              : 'border-border/80 hover:border-primary/40 hover:bg-card/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            accept=".pdf"
            className="hidden"
          />
          <span className="text-5xl mb-4">📤</span>
          <h3 className="text-base font-bold text-text-primary mb-1">
            Drag & drop your PDF file here
          </h3>
          <p className="text-xs text-muted font-semibold mb-4">
            or click to browse local files (max 10MB)
          </p>
        </div>

        {/* Real Progress Bar */}
        {isUploading && (
          <div className="mt-6 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold text-muted">
              <span>Uploading File...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2.5 w-full bg-surface border border-border rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Uploaded Documents Table List */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-md">
        <h2 className="text-lg font-bold text-text-primary mb-6 text-left">Your Documents</h2>

        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : documents.length === 0 ? (
          <div className="py-16 text-center text-sm font-semibold text-muted">
            📂 No documents uploaded yet. Drag a PDF above to begin.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/50 text-xs font-bold text-muted uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Name</th>
                  <th className="pb-3 font-semibold">Upload Date</th>
                  <th className="pb-3 font-semibold">Size</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className="border-b border-border/30 last:border-none group">
                    <td className="py-4 pr-3 max-w-[280px] truncate text-sm text-text-primary font-bold">
                      {editingId === doc.id ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                          <span className="text-xs text-muted">.pdf</span>
                          <button
                            onClick={() => handleRenameSubmit(doc.id)}
                            className="bg-success/10 hover:bg-success/20 text-success border border-success/20 rounded px-2 py-1 text-[10px] font-bold"
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="bg-muted/10 hover:bg-muted/20 text-muted border border-border rounded px-2 py-1 text-[10px] font-bold"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        doc.filename
                      )}
                    </td>
                    <td className="py-4 text-xs font-semibold text-muted">
                      {formatDate(doc.uploadDate)}
                    </td>
                    <td className="py-4 text-xs font-semibold text-muted">
                      {formatFileSize(doc.fileSize)}
                    </td>
                    <td className="py-4 text-right space-x-2 whitespace-nowrap">
                      {editingId !== doc.id && (
                        <>
                          <button
                            onClick={() => startRename(doc)}
                            className="bg-secondary/10 hover:bg-secondary/20 text-secondary border border-secondary/20 rounded-lg px-3 py-1.5 text-xs font-semibold"
                          >
                            Rename
                          </button>
                          <button
                            onClick={() => handleDelete(doc.id)}
                            className="bg-error/10 hover:bg-error/20 text-error border border-error/20 rounded-lg px-3 py-1.5 text-xs font-semibold"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadPDF;
