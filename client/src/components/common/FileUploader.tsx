import React, { useState, useCallback, useRef } from 'react';
import {
    Box,
    Button,
    Typography,
    Chip,
    useTheme,
} from '@mui/material';
import {
    AddPhotoAlternate,
    VideoFile,
    AttachFile,
    CloudUpload,
} from '@mui/icons-material';
import { FileUploadType } from '../../types';

interface FileConfig {
    label: string;
    icon: React.ReactNode;
    accept: string;
    maxSize: number;
    multiple: boolean;
    maxFiles: number;
}

const FILE_CONFIGS: Record<FileUploadType, FileConfig> = {
    images: {
        label: 'Add Images',
        icon: <AddPhotoAlternate />,
        accept: 'image/png,image/jpg,image/jpeg,image/gif,image/webp',
        maxSize: 10 * 1024 * 1024, // 10 MB
        multiple: true,
        maxFiles: 10,
    },
    videos: {
        label: 'Add Video',
        icon: <VideoFile />,
        accept: 'video/mp4,video/webm,video/quicktime',
        maxSize: 100 * 1024 * 1024, // 100 MB
        multiple: false,
        maxFiles: 1,
    },
    processFiles: {
        label: 'Add Process File',
        icon: <AttachFile />,
        accept: '.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.pdf',
        maxSize: 100 * 1024 * 1024, // 100 MB
        multiple: true,
        maxFiles: 5,
    },
};

interface FileUploaderProps {
    type?: FileUploadType;
    value?: any[];
    onChange: (files: any[]) => void;
    showPreview?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({
    type = 'images',
    value = [],
    onChange,
    showPreview = true,
}) => {
    const theme = useTheme();
    const config = FILE_CONFIGS[type];
    const [error, setError] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (selectedFiles: FileList | File[]) => {
        const files = Array.from(selectedFiles);
        setError('');

        if (config.maxFiles > 0 && value.length + files.length > config.maxFiles) {
            setError(
                `Maximum ${config.maxFiles} ${type === 'images' ? 'images' : type === 'videos' ? 'video' : 'files'} allowed. You selected ${value.length + files.length}.`
            );
            return;
        }

        const validFiles = files.filter((file) => {
            if (file.size > config.maxSize) {
                const sizeMB = Math.round(config.maxSize / (1024 * 1024));
                setError(`File too large: ${file.name}. Max ${sizeMB}MB.`);
                return false;
            }
            return true;
        });

        if (validFiles.length > 0) {
            onChange([...value, ...validFiles]);
        }
    };

    const onDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);
            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleFileSelect(e.dataTransfer.files);
            }
            e.dataTransfer.clearData();
        },
        [value, type, config, onChange]
    );

    const onDragOver = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isDragging) {
                setIsDragging(true);
            }
        },
        [isDragging]
    );

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    const removeFile = (index: number) => {
        const newFiles = value.filter((_, i) => i !== index);
        onChange(newFiles);
    };

    const clearAll = () => {
        onChange([]);
    };

    const renderPreview = (file: any) => {
        const isImage = file.type?.startsWith('image/');
        const isVideo = file.type?.startsWith('video/');

        if (!showPreview) {
            return null;
        }

        if (isImage) {
            const previewUrl = URL.createObjectURL(file);
            return (
                <Box
                    key={file.name + file.lastModified}
                    component="img"
                    src={previewUrl}
                    alt={file.name}
                    sx={{
                        width: 64,
                        height: 64,
                        borderRadius: 1,
                        objectFit: 'cover',
                        border: '1px solid',
                        borderColor: 'divider',
                    }}
                    onLoad={(e) => URL.revokeObjectURL(e.currentTarget.src)}
                />
            );
        }

        if (isVideo) {
            const previewUrl = URL.createObjectURL(file);
            return (
                <Box
                    key={file.name + file.lastModified}
                    component="video"
                    src={previewUrl}
                    controls
                    sx={{ width: 64, height: 64, borderRadius: 1, objectFit: 'cover' }}
                    onLoadedData={(e) => URL.revokeObjectURL(e.currentTarget.src)}
                />
            );
        }

        return <AttachFile sx={{ fontSize: 32, color: 'text.secondary' }} />;
    };

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <Box>
            {/* Drag & Drop Area */}
            <Box
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onClick={handleClick}
                sx={{
                    border: '2px dashed',
                    borderColor: isDragging ? 'primary.main' : 'divider',
                    borderRadius: 2,
                    p: 2,
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: isDragging ? 'action.hover' : 'background.paper',
                    transition: 'all 0.2s ease',
                }}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    accept={config.accept}
                    multiple={config.multiple}
                    onChange={(e) => {
                        if (e.target.files) {
                            handleFileSelect(e.target.files);
                        }
                        e.target.value = '';
                    }}
                />
                <CloudUpload sx={{ fontSize: 32, color: isDragging ? 'primary.main' : 'text.secondary', mb: 1 }} />
                <Typography variant="body2" color={isDragging ? 'primary.main' : 'text.secondary'} fontWeight={500}>
                    {isDragging ? 'Drop to upload' : config.label}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                    Max {Math.round(config.maxSize / (1024 * 1024))}MB · {config.maxFiles} file{config.maxFiles > 1 ? 's' : ''}
                </Typography>
            </Box>

            {/* Error */}
            {error && (
                <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                    {error}
                </Typography>
            )}

            {/* File List with Previews */}
            {value.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 1.5 }}>
                    {value.map((file, idx) => (
                        <Box
                            key={idx}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 0.5,
                                p: 1,
                                borderRadius: 1,
                                backgroundColor: 'action.hover',
                                border: '1px solid',
                                borderColor: 'divider',
                                maxWidth: { xs: '100%', sm: 120 },
                                width: { xs: '100%', sm: 'auto' },
                            }}
                        >
                            {renderPreview(file)}
                            <Chip
                                label={file.name || file.originalName}
                                size="small"
                                onDelete={() => removeFile(idx)}
                                sx={{
                                    maxWidth: { xs: '100%', sm: 120 },
                                    '& .MuiChip-label': {
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        px: 0.5,
                                    },
                                }}
                            />
                            <Typography variant="caption" color="text.secondary" noWrap>
                                {formatFileSize(file.size)}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            )}

            {/* Clear All Button */}
            {value.length > 0 && (
                <Button
                    size="small"
                    color="error"
                    onClick={clearAll}
                    sx={{ mt: 1, textTransform: 'none' }}
                >
                    Clear All
                </Button>
            )}
        </Box>
    );
};

export default FileUploader;