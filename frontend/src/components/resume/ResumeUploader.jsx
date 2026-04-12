import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { FileText, UploadCloud } from "lucide-react";
import { motion } from "framer-motion";
import { uploadResumeRequest } from "../../api/resumeApi";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import ResumePreview from "./ResumePreview";

export default function ResumeUploader({ onUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewText, setPreviewText] = useState("");
  const [filename, setFilename] = useState("");

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;

      if (!["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) {
        toast.error("Only PDF and DOCX files are allowed");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error("File must be 10MB or smaller");
        return;
      }

      setUploading(true);
      setProgress(0);
      setFilename(file.name);

      try {
        const data = await uploadResumeRequest(file, "", (event) => {
          if (event.total) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        });
        setPreviewText(data.resume.extracted_text);
        onUploaded(data.resume);
        toast.success("Resume uploaded and parsed");
      } catch (error) {
        toast.error(error.response?.data?.message || "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [onUploaded]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
  });

  return (
    <div className="space-y-6">
      <motion.div
        whileHover={{ y: -4, scale: 1.01 }}
        {...getRootProps()}
        className={`animated-dash min-h-[220px] cursor-pointer rounded-[32px] p-[2px] text-center transition ${
          isDragActive ? "shadow-cyan" : "shadow-violet"
        }`}
      >
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[30px] bg-[#0D0D14] p-8">
          <input {...getInputProps()} />
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} className="gradient-primary mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl glow-violet">
            <UploadCloud className="h-8 w-8 text-white" />
          </motion.div>
          <h3 className="font-display text-3xl font-semibold text-white">Drop your PDF here</h3>
          <p className="mt-2 max-w-xl text-sm text-slate-500">PDF, DOC, or DOCX up to 10MB. Resume IQ extracts the text and prepares it for NLP analysis.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {["PDF", "DOC", "DOCX"].map((format) => (
              <span key={format} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-slate-300">{format}</span>
            ))}
          </div>
          <Button className="mt-6">Choose file</Button>
          {filename ? (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-violet-100">
              <FileText className="h-4 w-4" />
              {filename}
            </div>
          ) : null}
          {uploading ? (
            <div className="mt-6 w-full max-w-md">
              <div className="mb-2 flex items-center justify-center gap-2 text-sm text-slate-400">
                <Spinner className="h-4 w-4" />
                Uploading and extracting
              </div>
              <div className="mx-auto h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full gradient-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
      <ResumePreview text={previewText} />
    </div>
  );
}
