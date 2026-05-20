import { AnimatePresence, motion } from "framer-motion";
import { Loader2, UploadCloud, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { uploadFile, uploadImage, uploadVideo } from "../services/cloudinaryService";

const uploaderByType = {
  image: uploadImage,
  video: uploadVideo,
  file: uploadFile,
};

const UploadModal = ({ isOpen, onClose, type = "image", onUploaded }) => {
  const [pending, setPending] = useState(false);
  const [file, setFile] = useState(null);

  const uploadAsset = async () => {
    if (!file) {
      toast.error("Select a file first.");
      return;
    }

    const uploader = uploaderByType[type] || uploadFile;
    setPending(true);
    try {
      const payload = await uploader(file);
      onUploaded?.(payload);
      toast.success("Upload success");
      setFile(null);
      onClose();
    } catch (error) {
      toast.error(error.message || "Upload failed.");
    } finally {
      setPending(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="glass-card w-full max-w-md p-6"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">Upload {type}</h3>
              <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>

            <label
              htmlFor="upload-file"
              className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-brand-border bg-white/5 p-8 text-center"
            >
              <UploadCloud className="h-8 w-8 text-brand-softEmerald" />
              <p className="text-sm text-brand-muted">
                {file ? file.name : `Click to choose a ${type} file`}
              </p>
              <input
                id="upload-file"
                type="file"
                className="hidden"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
            </label>

            <button
              type="button"
              onClick={uploadAsset}
              disabled={pending}
              className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-70"
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Upload"}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UploadModal;
