"use client";
import { useEffect, useState } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { Card, CardContent } from "../ui/card";
import { cn } from "@/lib/utils";
import {
  RenderEmptyState,
  RenderErrorState,
  RenderUploadedState,
  RenderUploadingState,
} from "./render-state";
import { v4 as uuidv4 } from "uuid";
import { toast } from "../ui/toast";

interface UploadState {
  id: string | null;
  file: File | null;
  uploading: boolean;
  progress: number;
  key?: string;
  isDeleting: boolean;
  error: boolean;
  objectUrl?: string;
  fileType: "image" | "video";
}

interface iAppProp {
  value?: string;
  onChange: (value: string) => void;
  fileTypeAccepted: "image" | "video";
  objectUrl?: string | null; // 1. Add this prop
}
// added the object url for teh edit route
const Uploader = ({
  value,
  onChange,
  fileTypeAccepted,
  objectUrl,
}: iAppProp) => {
  const [fileState, setFileState] = useState<UploadState>({
    error: false,
    file: null,
    id: null,
    uploading: false,
    progress: 0,
    fileType: fileTypeAccepted,
    isDeleting: false,
    key: value,
    objectUrl: objectUrl ?? undefined,
  });
  // upload the file
  const uploadFile = async (file: File) => {
    setFileState((prev) => ({ ...prev, uploading: true, progress: 0 }));
    try {
      // step 1
      const presignedResponse = await fetch(`/api/s3/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          size: file.size,
          isImage: fileTypeAccepted === "image" ? true : false,
        }),
      });

      if (!presignedResponse.ok) {
        toast.add({
          type: "error",
          description: " failed to get presigned URL",
        });
        setFileState((prev) => ({
          ...prev,
          uploading: false,
          progress: 0,
          error: true,
        }));
        return;
      }
      const data = await presignedResponse.json();
      const { presignedUrl, key } = data.response;

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentageCompleted = (event.loaded / event.total) * 100;
            setFileState((prev) => ({
              ...prev,
              progress: Math.round(percentageCompleted),
            }));
          }
        };
        xhr.onload = () => {
          if (xhr.status === 200 || xhr.status === 204) {
            setFileState((prev) => ({
              ...prev,
              uploading: false,
              progress: 100,
              key: key,
            }));
            onChange?.(key);
            toast.add({
              type: "success",
              description: "File uploaded successfully",
            });
            resolve();
          } else {
            reject(new Error("Upload failed..."));
          }
        };
        xhr.onerror = () => {
          reject(new Error("Upload failed"));
        };

        console.log(`front end ${presignedUrl}, ${file.type}`);

        xhr.open("PUT", presignedUrl);
        xhr.setRequestHeader("Content-Type", file.type);
        xhr.send(file);
      });
    } catch (error) {
      toast.add({ type: "error", description: "Something went wrong" });
      setFileState((prev) => ({
        ...prev,
        progress: 0,
        error: true,
        uploading: false,
      }));
    }
  };

  const renderContent = () => {
    if (fileState.uploading) {
      return (
        <RenderUploadingState
          progress={fileState.progress}
          file={fileState?.file as File}
        />
      );
    }
    if (fileState.error) {
      return <RenderErrorState />;
    }
    if (fileState.objectUrl) {
      return (
        <RenderUploadedState
          previewUrl={fileState.objectUrl}
          isDeleting={fileState.isDeleting}
          fileType={fileState.fileType}
          handleFileRemoval={handleRemoveFile}
        />
      );
    }
    return <RenderEmptyState isDragActive={isDragActive} />;
  };

  useEffect(() => {
    return () => {
      if (fileState.objectUrl && !fileState.objectUrl.startsWith("http")) {
        URL.revokeObjectURL(fileState.objectUrl);
      }
    };
  }, [fileState.objectUrl]);

  const handleRemoveFile = async () => {
    if (fileState.isDeleting || !fileState.objectUrl) return;

    try {
      setFileState((prev) => ({ ...prev, isDeleting: true }));
      const response = await fetch("/api/s3/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: fileState.key }),
      });

      if (!response.ok) {
        toast.add({
          type: "error",
          description: "Failed to remove file from storage",
        });
        setFileState((prev) => ({ ...prev, isDeleting: true, error: true }));
        return;
      }

      if (fileState.objectUrl && !fileState.objectUrl.startsWith("http")) {
        URL.revokeObjectURL(fileState.objectUrl);
      }
      onChange?.("");
      setFileState((prev) => ({
        ...prev,
        file: null,
        uploading: false,
        objectUrl: undefined,
        id: null,
        fileType: fileTypeAccepted,
        isDeleting: false,
        error: false,
      }));
      toast.add({ type: "success", description: "File removed successfully" });
    } catch (error) {
      toast.add({
        type: "error",
        description: "Failed to remove file. Please try again",
      });
      setFileState((prev) => ({
        ...prev,
        isDeleting: false,
        error: true,
      }));
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];

        if (fileState.objectUrl && !fileState.objectUrl.startsWith("http")) {
          URL.revokeObjectURL(fileState.objectUrl);
        }

        setFileState({
          file: file,
          uploading: false,
          progress: 0,
          objectUrl: URL.createObjectURL(file),
          error: false,
          id: uuidv4(),
          isDeleting: false,
          fileType: fileTypeAccepted,
        });
        uploadFile(file);
      }
    },
    accept:
      fileTypeAccepted === "video" ? { "video/*": [] } : { "image/*": [] },
    maxFiles: 1,
    multiple: false,
    maxSize:
      fileTypeAccepted === "image" ? 5 * 1024 * 1024 : 1 * 1024 * 1024 * 1024, //5mb calculation
    disabled: fileState.isDeleting || !!fileState.objectUrl,
    onDropRejected: (fileRejection: FileRejection[]) => {
      if (fileRejection.length) {
        const tooManyFiles = fileRejection.find(
          (rejection) => rejection.errors[0].code === "too-many-files",
        );
        const fileSizeTooBig = fileRejection.find(
          (rejection) => rejection.errors[0].code === "file-too-large",
        );
        const fileInvalidType = fileRejection.find(
          (rejection) => rejection.errors[0].code === "file-invalid-type",
        );

        if (fileInvalidType) {
          toast.add({
            type: "error",
            description: "Invalid file type. Please uplod an image",
          });
        }

        if (fileSizeTooBig) {
          toast.add({
            type: "error",
            description: "File size exceed the limit",
          });
        }

        if (tooManyFiles) {
          toast.add({
            type: "error",
            description: "Too many files selected, max is 1",
          });
        }
      }
    },
  });
  return (
    <Card
      className={cn(
        "relative border-2 border-dashed transition-colors duration-200 ease-in-out w-full h-64",
        isDragActive
          ? "border-primary bg-primary/10 border-solid"
          : "border-border hover:border-primary",
      )}
      {...getRootProps()}
    >
      <CardContent className="w-full h-full flex items-center justify-center p-4">
        {" "}
        <input {...getInputProps()} />
        {renderContent()}
        {/* <RenderErrorState /> */}
      </CardContent>
    </Card>
  );
};

export default Uploader;
function useConstructUrl() {
  throw new Error("Function not implemented.");
}
