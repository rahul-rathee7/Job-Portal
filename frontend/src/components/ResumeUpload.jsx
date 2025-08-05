import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';
import { 
    Upload, 
    FileText, 
    X, 
    CheckCircle, 
    AlertCircle,
    Download,
    Trash2
} from 'lucide-react';
import { FILE_LIMITS, ERROR_MESSAGES } from '../utils/constant.js';

const ResumeUpload = ({ onFileSelect, currentResume, onRemove }) => {
    const [dragActive, setDragActive] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file) => {
        setError('');
        
        // Validate file type
        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        
        if (!allowedTypes.includes(file.type)) {
            setError(ERROR_MESSAGES.INVALID_FILE_TYPE);
            return;
        }
        
        // Validate file size
        if (file.size > FILE_LIMITS.RESUME) {
            setError(ERROR_MESSAGES.FILE_TOO_LARGE);
            return;
        }
        
        setUploadedFile(file);
        onFileSelect?.(file);
    };

    const removeFile = () => {
        setUploadedFile(null);
        setError('');
        onRemove?.();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getFileIcon = (fileName) => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'pdf':
                return '📄';
            case 'doc':
            case 'docx':
                return '📝';
            default:
                return '📄';
        }
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Resume Upload
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Current Resume Display */}
                {currentResume && (
                    <div className="p-4 border rounded-lg bg-green-50">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                                <div>
                                    <p className="font-medium text-green-900">Current Resume</p>
                                    <p className="text-sm text-green-700">{currentResume.resumeOriginalName}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => window.open(currentResume.resume, '_blank')}
                                >
                                    <Download className="h-4 w-4 mr-1" />
                                    View
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={onRemove}
                                    className="text-red-600 hover:text-red-700"
                                >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Remove
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Upload Area */}
                {!currentResume && (
                    <div
                        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                            dragActive 
                                ? 'border-blue-500 bg-blue-50' 
                                : 'border-gray-300 hover:border-gray-400'
                        }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                    >
                        <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Upload your resume
                        </h3>
                        <p className="text-gray-600 mb-4">
                            Drag and drop your resume here, or click to browse
                        </p>
                        
                        {/* File Requirements */}
                        <div className="text-sm text-gray-500 space-y-1">
                            <p>Supported formats: PDF, DOC, DOCX</p>
                            <p>Maximum size: {formatFileSize(FILE_LIMITS.RESUME)}</p>
                        </div>
                        
                        <Button
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-4"
                        >
                            Choose File
                        </Button>
                        
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleFileInput}
                            className="hidden"
                        />
                    </div>
                )}

                {/* Uploaded File Display */}
                {uploadedFile && !currentResume && (
                    <div className="p-4 border rounded-lg bg-blue-50">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">{getFileIcon(uploadedFile.name)}</span>
                                <div>
                                    <p className="font-medium text-blue-900">{uploadedFile.name}</p>
                                    <p className="text-sm text-blue-700">
                                        {formatFileSize(uploadedFile.size)}
                                    </p>
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={removeFile}
                                className="text-red-600 hover:text-red-700"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Error Display */}
                {error && (
                    <div className="p-4 border rounded-lg bg-red-50">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-red-600" />
                            <p className="text-red-700">{error}</p>
                        </div>
                    </div>
                )}

                {/* Upload Progress (can be added later) */}
                {/* <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                </div> */}
            </CardContent>
        </Card>
    );
};

export default ResumeUpload; 