import { useState, useRef } from "react";
import toast from "react-hot-toast";

const UploadBox = () => {
  const [imageList, setImageList] = useState([]); // Selected images ki list
  const [targetFormat, setTargetFormat] = useState("image/webp"); // Default format WebP hai
  const [converting, setConverting] = useState(false);
  
  const fileInputRef = useRef(null);

  // 1. Multiple files select karke queue me daalna
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    if (imageList.length + selectedFiles.length > 100) {
      return toast.error("Maximum 100 images allowed altogether");
    }

    const newItems = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9) + Date.now(),
      originalName: file.name,
      file: file, 
      downloadUrl: null, 
      status: "pending", // pending, ready, failed
      formatGenerated: null // webp ya png track karne ke liye
    }));

    setImageList((prev) => [...prev, ...newItems]);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const removeImage = (id) => {
    setImageList((prev) => prev.filter((img) => img.id !== id));
  };

  // 2. Client-side par hi Image ko WebP ya PNG me convert karne ka core function
  const convertSingleImage = (file, format) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          // User ke select kiye format ke mutabik blob banana (Quality 85%)
          canvas.toBlob(
            (blob) => {
              if (!blob) return reject(new Error("Conversion failed"));
              resolve(blob);
            },
            format,
            0.85
          );
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // 3. Convert button click hone par bulk conversion chalana
  const handleBulkConversion = async () => {
    if (imageList.length === 0) return toast.error("Please add images first");
    
    setConverting(true);
    const extension = targetFormat === "image/webp" ? "webp" : "png";
    const toastId = toast.loading(`Converting images to ${extension.toUpperCase()}...`);

    try {
      const updatedList = await Promise.all(
        imageList.map(async (img) => {
          try {
            const convertedBlob = await convertSingleImage(img.file, targetFormat);
            const downloadUrl = URL.createObjectURL(convertedBlob);
            
            return {
              ...img,
              downloadUrl: downloadUrl,
              status: "ready",
              formatGenerated: extension
            };
          } catch (err) {
            return { ...img, status: "failed" };
          }
        })
      );

      setImageList(updatedList);
      toast.success(`All images converted to ${extension.toUpperCase()}! 🎯`, { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("Conversion process failed.", { id: toastId });
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg space-y-6 max-w-lg mx-auto border border-gray-100">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        multiple
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">Local Image Converter</h3>
          <p className="text-xs text-gray-500">Selected: {imageList.length} / 100</p>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Format Selector Dropdown */}
          <select
            value={targetFormat}
            onChange={(e) => setTargetFormat(e.target.value)}
            disabled={converting}
            className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-xl px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="image/webp">Convert to WebP</option>
            <option value="image/png">Convert to PNG</option>
          </select>

          <button
            type="button"
            onClick={triggerFileInput}
            disabled={converting}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-medium px-4 py-2 rounded-xl text-sm transition shadow-sm whitespace-nowrap"
          >
            + Add Images
          </button>
        </div>
      </div>

      {/* Selected Images List UI */}
      {imageList.length > 0 && (
        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {imageList.map((img) => (
            <div key={img.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
              <div className="truncate pr-2">
                <p className="text-sm font-medium text-gray-700 truncate">{img.originalName}</p>
                {img.status === "ready" ? (
                  <p className="text-xs text-emerald-500 font-bold uppercase">
                    Ready (.{img.formatGenerated})
                  </p>
                ) : img.status === "failed" ? (
                  <p className="text-xs text-red-500 font-semibold">Failed</p>
                ) : (
                  <p className="text-xs text-gray-400">Waiting to convert</p>
                )}
              </div>
              
              <div className="flex items-center space-x-2 flex-shrink-0">
                {/* Download link local file blob ke sath */}
                {img.status === "ready" && (
                  <a
                    href={img.downloadUrl}
                    download={img.originalName.replace(/\.[^/.]+$/, "") + `.${img.formatGenerated}`}
                    className="bg-blue-500 hover:bg-blue-600 text-white p-1.5 px-3 text-xs font-semibold rounded-lg transition shadow-sm"
                  >
                    Download
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(img.id)}
                  disabled={converting}
                  className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg text-xs font-medium"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Conversion Trigger Button */}
      <button
        onClick={handleBulkConversion}
        disabled={converting || imageList.length === 0}
        className={`w-full py-3 rounded-xl font-bold text-sm shadow-md transition ${
          imageList.length === 0 || converting
            ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
            : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white"
        }`}
      >
        {converting 
          ? "Converting Images..." 
          : `Convert All to ${targetFormat === "image/webp" ? "WebP" : "PNG"}`
        }
      </button>
    </div>
  );
};

export default UploadBox;