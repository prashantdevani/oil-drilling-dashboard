import React, { useState } from 'react';
import { Box, Button, Text, Alert, Group, FileInput } from '@mantine/core';
import { IconUpload, IconCheck, IconAlertCircle } from '@tabler/icons-react';
import { drillingDataService } from '../services/api';
import { UploadResponse } from '../types';

interface FileUploadProps {
  onUploadSuccess: (data: UploadResponse) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const handleFileChange = (selectedFile: File | null) => {
    setFile(selectedFile);
    setUploadStatus({ type: null, message: '' });
  };

  const handleUpload = async () => {
    if (!file) {
      setUploadStatus({
        type: 'error',
        message: 'Please select a file to upload',
      });
      return;
    }

    setUploading(true);
    setUploadStatus({ type: null, message: '' });

    try {
      const response = await drillingDataService.uploadFile(file);
      setUploadStatus({
        type: 'success',
        message: `File uploaded successfully! ${response.dataPoints} data points processed.`,
      });
      onUploadSuccess(response);
      setFile(null);
    } catch (error: any) {
      setUploadStatus({
        type: 'error',
        message: error.response?.data?.error || 'Error uploading file',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box className="bg-white rounded-lg border border-gray-200 p-6">
      <Text fw={600} mb="md" className="text-gray-800">
        Upload Drilling Data
      </Text>
      
      <FileInput
        placeholder="Select Excel file (.xlsx, .xls)"
        accept=".xlsx,.xls"
        value={file}
        onChange={handleFileChange}
        mb="md"
        leftSection={<IconUpload size={16} />}
      />

      <Group>
        <Button
          onClick={handleUpload}
          loading={uploading}
          disabled={!file}
          leftSection={<IconUpload size={16} />}
        >
          Upload File
        </Button>
      </Group>

      {uploadStatus.type && (
        <Alert
          mt="md"
          color={uploadStatus.type === 'success' ? 'green' : 'red'}
          icon={uploadStatus.type === 'success' ? <IconCheck size={16} /> : <IconAlertCircle size={16} />}
        >
          {uploadStatus.message}
        </Alert>
      )}
    </Box>
  );
};

export default FileUpload;
