
import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';

interface ResultDisplayProps {
  isLoading: boolean;
  generatedImages: string[] | null;
}

const LoadingSpinner: React.FC = () => (
  <div className="flex flex-col items-center justify-center text-center text-gray-600 py-12">
    <svg className="animate-spin -ml-1 mr-3 h-12 w-12 text-indigo-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <p className="text-xl font-bold text-gray-800">이미지를 생성하고 있습니다...</p>
    <p className="text-gray-500 mt-2">선택하신 배경과 악세서리를 조합하여 AI가 작업 중입니다.</p>
    <p className="text-xs text-gray-400 mt-1">이미지 수량에 따라 시간이 소요될 수 있습니다.</p>
  </div>
);

const ResultDisplay: React.FC<ResultDisplayProps> = ({ isLoading, generatedImages }) => {
  
  const handleDownloadAll = () => {
    if (!generatedImages) return;
    
    // Trigger download for each image with a delay to prevent browser blocking
    generatedImages.forEach((src, index) => {
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = src;
        link.download = `fitting-result-${index + 1}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, index * 400);
    });
  };

  return (
    <div className="w-full bg-white p-6 rounded-xl shadow-lg min-h-[400px] flex flex-col relative">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-700 mb-4 sm:mb-0">6. 생성 결과</h2>
        {generatedImages && generatedImages.length > 0 && !isLoading && (
           <button 
             onClick={handleDownloadAll}
             className="flex items-center px-5 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors text-sm font-bold shadow-md"
           >
             <DownloadIcon />
             <span className="ml-2">전체 이미지 다운로드 ({generatedImages.length}장)</span>
           </button>
        )}
      </div>

      <div className="flex-grow">
        {isLoading ? (
          <LoadingSpinner />
        ) : generatedImages && generatedImages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {generatedImages.map((imageSrc, index) => (
              <div key={index} className="group relative border rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 aspect-[3/2]">
                <img 
                  src={imageSrc} 
                  alt={`Generated Image ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
                   <a
                      href={imageSrc}
                      download={`fitting-result-${index + 1}.png`}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 inline-flex items-center px-4 py-2 bg-green-500 text-white font-semibold rounded-lg shadow-md hover:bg-green-600 transform translate-y-4 group-hover:translate-y-0"
                    >
                      <DownloadIcon />
                      <span className="ml-2 text-sm">다운로드</span>
                    </a>
                </div>
                <div className="absolute top-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  #{index + 1}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-400 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            <p>생성된 이미지가 이곳에 표시됩니다.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultDisplay;
