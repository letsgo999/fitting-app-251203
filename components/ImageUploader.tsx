
import React, { useCallback, useRef } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface ImageUploaderProps {
  id: string;
  title: string;
  description: string;
  onImageUpload: (file: File) => void;
  imageSrc: string | null;
  onGenerate?: () => Promise<void>;
  isGenerating?: boolean;
  generateLabel?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  id,
  title,
  description,
  onImageUpload,
  imageSrc,
  onGenerate,
  isGenerating,
  generateLabel = "AI로 생성하기"
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    } else if (file) {
      alert('유효한 이미지 파일을 선택해주세요.');
    }
  }, [onImageUpload]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    } else if (file) {
      alert('유효한 이미지 파일을 선택해주세요.');
    }
  }, [onImageUpload]);

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };
  
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-700 mb-2">{title}</h2>
      <p className="text-sm text-gray-500 mb-4 h-10">{description}</p>
      
      {onGenerate && (
        <div className="mb-4">
          <button
            onClick={onGenerate}
            disabled={isGenerating}
            className="w-full px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center text-sm"
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                생성 중...
              </>
            ) : (
              `✨ ${generateLabel}`
            )}
          </button>
        </div>
      )}

      <div className="flex-grow min-h-[200px]">
        <input
          type="file"
          id={id}
          ref={fileInputRef}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
          onChange={handleFileChange}
        />
        <label
          htmlFor={id}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className={`flex flex-col items-center justify-center w-full h-full border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-200
            ${imageSrc ? 'border-indigo-300' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
        >
          {imageSrc ? (
            <div className="relative w-full h-full group flex items-center justify-center" onClick={(e) => { e.preventDefault(); triggerFileSelect();}}>
              <img src={imageSrc} alt="Preview" className="w-full h-full object-contain rounded-lg p-2 max-h-64" />
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg">
                <span className="text-white text-sm font-semibold">이미지 변경</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center p-4">
              <UploadIcon />
              <p className="mb-2 text-sm text-gray-500">
                <span className="font-semibold">클릭하여 업로드</span>
              </p>
              <p className="text-xs text-gray-500">또는 드래그 앤 드롭</p>
            </div>
          )}
        </label>
      </div>
    </div>
  );
};

export default ImageUploader;
