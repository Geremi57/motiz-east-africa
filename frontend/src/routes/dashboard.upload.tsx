import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
// import { Toaster } from "../components/ui/sonner";
import { Upload, Video, FileText, X } from "lucide-react";
// import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { API_URL } from "../lib/api";

import { useRef, useState, useEffect } from "react";

export const Route = createFileRoute("/dashboard/upload")({
  component: UploadPage,
});

const contentTypes = [
  { value: "tutorial", label: "Tutorial" },
  { value: "installation_guide", label: "Installation Guide" },
  { value: "repair_guide", label: "Repair Guide" },
  { value: "maintenance_guide", label: "Maintenance Guide" },
  { value: "product_review", label: "Product Review" },
  { value: "product_comparison", label: "Product Comparison" },
  { value: "product_showcase", label: "Product Showcase" },
  { value: "diagnostic_guide", label: "Diagnostic Guide" },
  { value: "diy_project", label: "DIY Project" },
  { value: "automotive_tips", label: "Automotive Tips & Tricks" },
  { value: "news_updates", label: "Automotive News & Updates" },
  { value: "driving_safety", label: "Driving & Safety" },
  { value: "vehicle_walkthrough", label: "Vehicle Walkthrough" },
];

const categories = [
  "Engine",
  "Brakes",
  "Transmission & Drivetrain",
  "Suspension & Steering",
  "Electrical Systems",
  "Battery & Charging",
  "Cooling System",
  "Air Conditioning & Heating",
  "Fuel System",
  "Exhaust & Emissions",
  "Tires & Wheels",
  "Bodywork & Exterior",
  "Interior & Accessories",
  "Lighting",
  "Filters & Fluids",
  "Diagnostics & Warning Lights",
  "Preventive Maintenance",
  "Performance & Modifications",
  "Car Electronics & Technology",
  "Detailing & Cleaning",
  "Security & Anti-Theft",
  "Motorcycles",
  "Commercial Vehicles",
  "General Automotive",
];

function UploadPage() {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
   useEffect(() => {
  console.log("Uploading changed:", uploading);
}, [uploading]);console.log("uploading:", uploading)

const [duration, setDuration] = useState(0);
const fileInputRef = useRef<HTMLInputElement>(null);
const [file, setFile] = useState<File | null>(null);


const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
const [generatingThumbnail, setGeneratingThumbnail] = useState(false);

useEffect(() => {
  if (!thumbnailFile) {
    setThumbnailPreview(null);
    return;
  }

  const previewUrl = URL.createObjectURL(thumbnailFile);
  setThumbnailPreview(previewUrl);

  return () => URL.revokeObjectURL(previewUrl);
}, [thumbnailFile]);

const [form, setForm] = useState({
  title: "",
  description: "",
  videoUrl: "",
  thumbnail: "",
  make: "",
  model: "",
  year: "",
  difficulty: "Easy",
  category: "Engine",
  contentType: "tutorial",
  isSponsored: false,
  estimatedTime: "",
});


const generateVideoThumbnail = (videoFile: File): Promise<File | null> =>
  new Promise((resolve) => {
    const video = document.createElement("video");
    const objectUrl = URL.createObjectURL(videoFile);

    const cleanup = () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    video.onerror = () => {
      cleanup();
      resolve(null);
    };

    video.onloadedmetadata = () => {
      const seekTo = Math.min(1, Math.max(0, video.duration / 2));
      video.currentTime = seekTo;
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext("2d");
        if (!context || canvas.width === 0 || canvas.height === 0) {
          cleanup();
          resolve(null);
          return;
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          cleanup();

          if (!blob) {
            resolve(null);
            return;
          }

          resolve(new File([blob], "thumbnail.jpg", { type: "image/jpeg" }));
        }, "image/jpeg", 0.85);
      } catch {
        cleanup();
        resolve(null);
      }
    };

    video.src = objectUrl;
  });

const uploadTutorial = async (e: React.FormEvent) => {
  e.preventDefault();
  
  console.log(file)
  
  
  if (!file) {
      alert("Please select a video first.");
      return;
    }
    
    setUploading(true);
  const formData = new FormData();

  formData.append("video", file);

  const thumbnail = await generateVideoThumbnail(file);
 if (thumbnailFile) {
  formData.append("thumbnail", thumbnailFile);
} else {
  console.warn("No video thumbnail available.");
}

  formData.append("title", form.title);
  formData.append("description", form.description);
  formData.append("make", form.make);
  formData.append("model", form.model);
  formData.append("year", form.year);
  formData.append("difficulty", form.difficulty);
  formData.append("category", form.category);
  formData.append("content_type", form.contentType);
  formData.append("is_sponsored", form.isSponsored.toString());
  formData.append("estimated_time", duration.toString());

try{
  const response = await fetch(`${API_URL}/upload`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });console.log("video sent")


  const data = await response.json();

  if (!response.ok) {
   toast.error("Upload failed", {
  description: data.error,
});
    return;
  }
 toast.success("Tutorial uploaded!", {
  description: "Your tutorial has been submitted for review.",
});

      setTimeout(() => navigate({ to: "/dashboard" }), 1800);
 

}catch (err) {
      // network error, CORS failure, backend down, etc.
      toast.error("Could not reach server", {
        description: err instanceof Error ? err.message : "Check that the backend is running.",
      });

}finally {
  setUploading(false)
}
};

  const [mode, setMode] = useState<"video" | "manual">("video");
  console.log(API_URL)
  return (
    <>
    <div>
      <div className="text-xs uppercase tracking-[0.25em] text-primary">
        // New upload
      </div>
      <h1 className="mt-1 font-display text-4xl">Share what you know.</h1>
      <p className="text-muted-foreground">
        Upload a tutorial video or a full service manual. We handle hosting and
        payouts.
      </p>
    </div>

    <form onSubmit={uploadTutorial} className="panel space-y-6 rounded-lg p-6">
      {/* File Upload */}
      <div>
        <Label className="text-xs uppercase tracking-widest text-muted-foreground">
          {mode === "video" ? "Video file" : "Manual PDF"}
        </Label>

        <div className="mt-2 flex flex-col items-center justify-center rounded-md border-2 border-dashed border-border bg-background py-12">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="h-6 w-6" />
          </div>

          {thumbnailPreview ? (
  <div className="mt-4 w-full max-w-md overflow-hidden rounded-lg border border-border">
    <img
      src={thumbnailPreview}
      alt="Selected video thumbnail preview"
      className="aspect-video w-full object-cover"
    />

    <div className="flex items-center gap-2 p-3">
      <Video className="h-4 w-4 shrink-0 text-primary" />

      <span className="truncate text-sm font-medium">
        {file?.name}
      </span>

      <Badge className="ml-auto shrink-0">Preview ready</Badge>
    </div>
  </div>
) : generatingThumbnail ? (
  <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
    <Loader2 className="h-4 w-4 animate-spin" />
    Generating thumbnail...
  </div>
) : (
  <div className="mt-4 text-sm font-medium">
    {file
      ? file.name
      : `Drop your ${mode === "video" ? "MP4/MOV" : "PDF"} here`}
  </div>
)}

          <div className="mt-1 text-xs text-muted-foreground">
            {mode === "video"
              ? "Up to 2 GB · 4K supported"
              : "Up to 500 MB"}
          </div>

         <input
  ref={fileInputRef}
  type="file"
  accept="video/*"
  className="hidden"


  onChange={async (e) => {
  const selectedFile = e.target.files?.[0];

  if (!selectedFile) return;

  setFile(selectedFile);
  setThumbnailFile(null);
  setGeneratingThumbnail(true);

  const video = document.createElement("video");
  const videoUrl = URL.createObjectURL(selectedFile);

  video.preload = "metadata";

  video.onloadedmetadata = () => {
    setDuration(Math.round(video.duration));
    URL.revokeObjectURL(videoUrl);
  };

  video.onerror = () => {
    URL.revokeObjectURL(videoUrl);
    console.error("Could not read video metadata");
  };

  video.src = videoUrl;

  try {
    const thumbnail = await generateVideoThumbnail(selectedFile);
    setThumbnailFile(thumbnail);
  } finally {
    setGeneratingThumbnail(false);
  }
}}
/>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => fileInputRef.current?.click()}
          >
            Choose file
          </Button>
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Title */}
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value,
              })
            }
            placeholder="Replacing valve cover gasket on 2009 Toyota Camry"
          />
        </div>

        {/* Make */}
        <div className="space-y-1.5">
          <Label htmlFor="make">Make</Label>
          <Input
            id="make"
            value={form.make}
            onChange={(e) =>
              setForm({
                ...form,
                make: e.target.value,
              })
            }
            placeholder="Toyota"
          />
        </div>

        {/* Model */}
        <div className="space-y-1.5">
          <Label htmlFor="model">Model</Label>
          <Input
            id="model"
            value={form.model}
            onChange={(e) =>
              setForm({
                ...form,
                model: e.target.value,
              })
            }
            placeholder="Camry"
          />
        </div>

        {/* Year */}
        <div className="space-y-1.5">
          <Label htmlFor="year">Year</Label>
          <Input
            id="year"
            type="number"
            value={form.year}
            onChange={(e) =>
              setForm({
                ...form,
                year: e.target.value,
              })
            }
            placeholder="2009"
          />
        </div>

     <div className="space-y-1.5">
  <Label>Estimated Time</Label>
  <div className="rounded-md border px-3 py-2 text-sm">
   {duration > 0
  ? `${Math.floor(duration / 60)}m ${duration % 60}s`
  : "Select a video"}
  </div>
</div>

        {/* Difficulty */}
        <div className="space-y-1.5">
          <Label htmlFor="difficulty">Difficulty</Label>
          <select
            id="difficulty"
            value={form.difficulty}
            onChange={(e) =>
              setForm({
                ...form,
                difficulty: e.target.value,
              })
            }
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>


{/* Content Type */}
<div className="space-y-1.5">
  <Label htmlFor="contentType">Content Type</Label>
  <select
    id="contentType"
    value={form.contentType}
    onChange={(e) =>
      setForm({ ...form, contentType: e.target.value })
    }
    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
  >
    {contentTypes.map((type) => (
      <option key={type.value} value={type.value}>
        {type.label}
      </option>
    ))}
  </select>
</div>

{/* Automotive Category */}
<div className="space-y-1.5">
  <Label htmlFor="category">Automotive Category</Label>
  <select
    id="category"
    value={form.category}
    onChange={(e) =>
      setForm({ ...form, category: e.target.value })
    }
    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
  >
    {categories.map((category) => (
      <option key={category} value={category}>
        {category}
      </option>
    ))}
  </select>
</div>

{/* Sponsored Content Disclosure */}
<div className="flex items-start gap-3 rounded-md border p-3 md:col-span-2">
  <input
    id="isSponsored"
    type="checkbox"
    checked={form.isSponsored}
    onChange={(e) =>
      setForm({ ...form, isSponsored: e.target.checked })
    }
    className="mt-1 h-4 w-4"
  />
  <div className="space-y-1">
    <Label htmlFor="isSponsored">Sponsored Content</Label>
    <p className="text-sm text-muted-foreground">
      Mark this if a brand or business paid for or sponsored this video.
    </p>
  </div>
</div>

        {/* Description */}
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value,
              })
            }
            placeholder="Describe the repair process, required tools, common mistakes, and any tips..."
          />
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-2 border-t border-border pt-6">
        <Button type="button" variant="ghost">
          Save Draft
        </Button>

        <Button
  type="submit"
  size="lg"
  disabled={uploading}
>
  {uploading ? (
    <>
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Uploading...
    </>
  ) : (
    <>
      <Upload className="mr-2 h-4 w-4" />
      Publish Tutorial
    </>
  )}
</Button>
      </div>
    </form>
    </>
);
}
