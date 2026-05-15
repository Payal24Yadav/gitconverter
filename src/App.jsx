import { useState } from "react";
import UploadBox from "./components/UploadBox";
import ImageCard from "./components/ImageCard";
import { Toaster } from "react-hot-toast";

function App() {
  const [uploadedImages, setUploadedImages] = useState([]);

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <Toaster />

      <div className="max-w-5xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold text-center">
          Image Upload System
        </h1>

        <UploadBox setUploadedImages={setUploadedImages} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {uploadedImages.map((image, index) => (
            <ImageCard key={index} image={image} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;