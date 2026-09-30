import { useState, useRef, useCallback } from "react";
import { Upload, Camera, X, Image as ImageIcon, Plus } from "lucide-react";
import { Modal } from "@/components/Modal";
import { ProcessingState } from "@/components/LoadingState";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/Toast";
import type { SummaryContent } from "@/types";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSummaryGenerated: (summary: SummaryContent, imagePath: string) => void;
}

type Phase = "upload" | "preview" | "processing" | "error";

interface UploadedImage {
  file: File;
  preview: string;
}

const PROCESSING_STEPS = [
  "Reading your notes...",
  "Understanding the content...",
  "Creating your study summary...",
  "Preparing your handwritten note...",
];

export function UploadModal({ isOpen, onClose, onSummaryGenerated }: UploadModalProps) {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<Phase>("upload");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [processingStep, setProcessingStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const reset = useCallback(() => {
    setPhase("upload");
    setImages([]);
    setProcessingStep(0);
    setErrorMessage("");
  }, []);

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    const newImages: UploadedImage[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
        toast("Please select JPG, PNG, or WebP images only.", "error");
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast(`"${file.name}" is too large. Please use images under 10MB.`, "error");
        continue;
      }
      const preview = URL.createObjectURL(file);
      newImages.push({ file, preview });
    }
    if (newImages.length > 0) {
      setImages((prev) => [...prev, ...newImages]);
      setPhase("preview");
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      if (updated.length === 0) setPhase("upload");
      return updated;
    });
  };

  const handleGenerate = async () => {
    if (images.length === 0 || !user) return;

    setPhase("processing");
    setProcessingStep(0);

    const stepInterval = setInterval(() => {
      setProcessingStep((prev) => Math.min(prev + 1, PROCESSING_STEPS.length - 1));
    }, 2500);

    try {
      const uploadedPaths: string[] = [];
      for (const img of images) {
        const fileExt = img.file.name.split(".").pop() || "jpg";
        const fileName = `${user.id}/notes/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("note-images")
          .upload(fileName, img.file);

        if (uploadError) {
          clearInterval(stepInterval);
          setErrorMessage("Could not upload your image. Please check your connection and try again.");
          setPhase("error");
          return;
        }
        uploadedPaths.push(fileName);
      }

      const { data } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-summary`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ imagePaths: uploadedPaths, userId: user.id }),
        }
      );

      clearInterval(stepInterval);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        setErrorMessage(errData.error || "Something went wrong while creating your summary. Your original note is safe. Please try again.");
        setPhase("error");
        return;
      }

      const result = await response.json();

      if (result.error) {
        setErrorMessage(result.error);
        setPhase("error");
        return;
      }

      setProcessingStep(PROCESSING_STEPS.length - 1);

      const primaryImagePath = uploadedPaths[0];
      setTimeout(() => {
        onSummaryGenerated(result as SummaryContent, primaryImagePath);
        reset();
        onClose();
      }, 500);
    } catch {
      clearInterval(stepInterval);
      setErrorMessage("Something went wrong. Please check your connection and try again.");
      setPhase("error");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add Study Note" className="sm:max-w-md">
      {/* Phase: Upload */}
      {phase === "upload" && (
        <div className="py-4">
          <p className="text-sm text-charcoal-muted font-body mb-6 text-center">
            Upload a photo of your notes or textbook page, and Notee will turn it into a beautiful summary.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl bg-purple-lighter hover:bg-purple-light/30 text-purple font-body font-500 text-sm transition-all active:scale-[0.98]"
            >
              <Upload className="w-5 h-5" />
              Upload Image
            </button>
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-xl bg-white border border-charcoal/10 hover:border-purple/20 text-charcoal font-body font-500 text-sm transition-all active:scale-[0.98]"
            >
              <Camera className="w-5 h-5" />
              Take Photo
            </button>
          </div>
          <p className="text-xs text-charcoal-muted font-body mt-4 text-center">
            Supports JPG, PNG, WebP · Max 10MB · Multiple images allowed
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
        </div>
      )}

      {/* Phase: Preview */}
      {phase === "preview" && images.length > 0 && (
        <div className="py-4">
          <p className="text-sm text-charcoal-muted font-body mb-4 text-center">
            {images.length === 1 ? "Looks good? Let's create your summary." : `${images.length} images selected. Let's create your summary.`}
          </p>
          <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
            {images.map((img, i) => (
              <div key={i} className="relative rounded-xl overflow-hidden bg-charcoal/5">
                <img src={img.preview} alt={`Preview ${i + 1}`} className="w-full max-h-40 object-contain" />
                <button
                  onClick={() => handleRemoveImage(i)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-charcoal/60 text-white flex items-center justify-center hover:bg-charcoal/80 transition-colors"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
                {images.length > 1 && (
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-charcoal/60 text-white text-xs font-body">
                    {i + 1}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2.5 bg-white border border-charcoal/10 text-charcoal rounded-xl font-body font-500 text-sm hover:border-purple/20 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add more
            </button>
          </div>
          <button
            onClick={handleGenerate}
            className="w-full py-3 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors shadow-purple active:scale-95 flex items-center justify-center gap-2"
          >
            <ImageIcon className="w-4 h-4" />
            Generate Summary
          </button>
        </div>
      )}

      {/* Phase: Processing */}
      {phase === "processing" && (
        <div className="py-6">
          <ProcessingState steps={PROCESSING_STEPS} currentStep={processingStep} />
        </div>
      )}

      {/* Phase: Error */}
      {phase === "error" && (
        <div className="py-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <X className="w-8 h-8 text-red-500" />
          </div>
          <p className="font-body text-sm text-charcoal mb-6 max-w-xs">{errorMessage}</p>
          <div className="flex gap-3">
            <button
              onClick={() => setPhase("preview")}
              className="px-6 py-2.5 bg-purple text-white rounded-xl font-body font-500 text-sm hover:bg-purple-dark transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={handleClose}
              className="px-6 py-2.5 bg-white border border-charcoal/10 text-charcoal rounded-xl font-body font-500 text-sm hover:border-charcoal/20 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
