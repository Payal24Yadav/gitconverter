// const ProgressBar = ({ progress }) => {
//   return (
//     <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
//       <div
//         className="bg-blue-500 h-full text-xs text-white flex items-center justify-center transition-all duration-300"
//         style={{ width: `${progress}%` }}
//       >
//         {progress}%
//       </div>
//     </div>
//   );
// };

// export default ProgressBar;



// src/components/ProgressBar.jsx
const ProgressBar = ({ progress, currentFileIndex, totalFiles }) => {
  if (totalFiles === 0) return null;

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between text-sm font-medium text-gray-700">
        <span>
          Uploading: {currentFileIndex} of {totalFiles}
        </span>
        <span>{progress}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;