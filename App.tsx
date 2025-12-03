
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ResultDisplay from './components/ResultDisplay';
import Footer from './components/Footer';
import { 
  generateVirtualTryOnImage, 
  generateAiModelImage, 
  generateAiClothingImage,
  generateAiAccessoryImage
} from './services/geminiService';
import { fileToBase64 } from './utils/imageUtils';

interface ImageData {
  base64: string;
  mimeType: string;
}

const BACKGROUND_OPTIONS = [
  { id: 'studio', name: '스튜디오 화이트', prompt: 'clean white studio background, professional fashion lighting' },
  { id: 'studio-lightgrey', name: '스튜디오 연그레이', prompt: 'clean light grey studio background, minimal, professional fashion photography lighting' },
  { id: 'studio-navy', name: '스튜디오 남색', prompt: 'solid dark navy blue studio background, elegant, formal atmosphere' },
  { id: 'broadcasting', name: '스튜디오 방송국', prompt: 'TV broadcasting studio set background, bright studio lights, newsroom or talk show style, depth of field' },
  { id: 'cafe', name: '모던 카페', prompt: 'cozy modern cafe interior with blurred background, warm lighting' },
  { id: 'street', name: '도심 거리', prompt: 'busy city street, daytime, urban fashion photography style' },
  { id: 'park', name: '자연 공원', prompt: 'green park with trees and dappled sunlight, nature background' },
  { id: 'beach', name: '해변가', prompt: 'sunny beach with ocean view and blue sky, summer vibe' },
  { id: 'hotel', name: '럭셔리 호텔', prompt: 'luxury hotel lobby, elegant atmosphere, marble floors' },
  { id: 'room', name: '미니멀 룸', prompt: 'minimalist interior room, beige tones, soft shadows, sunlight from window' },
  { id: 'runway', name: '패션 런웨이', prompt: 'fashion runway stage, spotlights, audience in dark background' },
  { id: 'vintage', name: '빈티지 벽돌', prompt: 'vintage brick wall street, texture, edgy street style' },
  { id: 'neon', name: '야간 네온', prompt: 'city night scene with colorful neon lights, cyberpunk fashion vibe' },
];

const ACCESSORY_OPTIONS = [
  { id: 'none', name: '없음 (의상 집중)', prompt: 'no additional accessories, focus on clothing' },
  { id: 'sunglasses', name: '선글라스', prompt: 'wearing stylish sunglasses' },
  { id: 'handbag', name: '가죽 핸드백', prompt: 'holding a luxury leather handbag' },
  { id: 'hat', name: '여름 모자', prompt: 'wearing a wide-brimmed summer hat' },
  { id: 'scarf', name: '실크 스카프', prompt: 'wearing a silk scarf around neck' },
  { id: 'necklace', name: '진주 목걸이', prompt: 'wearing an elegant pearl necklace' },
  { id: 'watch', name: '손목 시계', prompt: 'wearing a classic wristwatch' },
  { id: 'belt', name: '패션 벨트', prompt: 'wearing a stylish waist belt' },
  { id: 'earrings', name: '골드 귀걸이', prompt: 'wearing gold hoop earrings' },
  { id: 'bracelet', name: '팔찌', prompt: 'wearing a layered bracelet' },
];

const App: React.FC = () => {
  // API Key State
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [isAiStudio, setIsAiStudio] = useState<boolean>(false);

  // Image State
  const [modelImage, setModelImage] = useState<ImageData | null>(null);
  const [clothingImage, setClothingImage] = useState<ImageData | null>(null);
  const [accessoryImage, setAccessoryImage] = useState<ImageData | null>(null);
  
  // Preview State
  const [modelImagePreview, setModelImagePreview] = useState<string | null>(null);
  const [clothingImagePreview, setClothingImagePreview] = useState<string | null>(null);
  const [accessoryImagePreview, setAccessoryImagePreview] = useState<string | null>(null);

  // Selection State
  const [selectedBackgroundIds, setSelectedBackgroundIds] = useState<string[]>(['studio']);
  const [selectedAccessoryOptionIds, setSelectedAccessoryOptionIds] = useState<string[]>(['none']);

  // UI State
  const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingModel, setIsGeneratingModel] = useState<boolean>(false);
  const [isGeneratingClothing, setIsGeneratingClothing] = useState<boolean>(false);
  const [isGeneratingAccessory, setIsGeneratingAccessory] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // --- API Key Check ---
  useEffect(() => {
    const checkApiKey = async () => {
      // Check if running in AI Studio context with helper
      if ((window as any).aistudio) {
        setIsAiStudio(true);
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      } else {
        // Fallback for standard environments (e.g., Netlify)
        let key = '';
        try {
          // Priority 1: Vite standard (exposed via import.meta.env)
          // Note: In some setups import.meta might be undefined, so we guard it
          // @ts-ignore
          if (import.meta && import.meta.env && import.meta.env.VITE_API_KEY) {
             // @ts-ignore
             key = import.meta.env.VITE_API_KEY;
          }
        } catch (e) {}

        if (!key) {
           try {
             // Priority 2: process.env (Legacy/Webpack)
             key = process.env.VITE_API_KEY || process.env.API_KEY || '';
           } catch (e) {}
        }

        if (key && key.length > 0) {
          setHasApiKey(true);
        } else {
          setHasApiKey(false);
        }
      }
    };
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  // --- Upload Handlers ---
  const handleUpload = async (
    file: File, 
    setPreview: (url: string | null) => void, 
    setData: (data: ImageData | null) => void,
    errorMsg: string
  ) => {
    setPreview(URL.createObjectURL(file));
    try {
      const { base64 } = await fileToBase64(file);
      setData({ base64, mimeType: file.type });
      setGeneratedImages(null);
      setError(null);
    } catch (err) {
      setError(errorMsg);
      setPreview(null);
    }
  };

  const handleModelImageUpload = (file: File) => handleUpload(file, setModelImagePreview, setModelImage, '모델 이미지를 불러오는데 실패했습니다.');
  const handleClothingImageUpload = (file: File) => handleUpload(file, setClothingImagePreview, setClothingImage, '의상 이미지를 불러오는데 실패했습니다.');
  const handleAccessoryImageUpload = (file: File) => handleUpload(file, setAccessoryImagePreview, setAccessoryImage, '악세서리 이미지를 불러오는데 실패했습니다.');

  // --- AI Generation Handlers (Input Images) ---
  const handleAiGenerate = async (
    genFunction: () => Promise<string>,
    setIsGenerating: (v: boolean) => void,
    setPreview: (v: string | null) => void,
    setData: (v: ImageData | null) => void,
    errorMsg: string
  ) => {
    setIsGenerating(true);
    setError(null);
    setGeneratedImages(null);
    setData(null);
    setPreview(null);

    try {
      const resultBase64 = await genFunction();
      setData({ base64: resultBase64, mimeType: 'image/png' });
      setPreview(`data:image/png;base64,${resultBase64}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '알 수 없는 오류';
      if (msg.includes('Requested entity was not found')) {
        setHasApiKey(false);
        if ((window as any).aistudio) {
             (window as any).aistudio.openSelectKey();
        }
      }
      setError(`${errorMsg}: ${msg}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateModel = () => handleAiGenerate(generateAiModelImage, setIsGeneratingModel, setModelImagePreview, setModelImage, '모델 생성 실패');
  const handleGenerateClothing = () => handleAiGenerate(generateAiClothingImage, setIsGeneratingClothing, setClothingImagePreview, setClothingImage, '의상 생성 실패');
  const handleGenerateAccessory = () => handleAiGenerate(generateAiAccessoryImage, setIsGeneratingAccessory, setAccessoryImagePreview, setAccessoryImage, '악세서리 생성 실패');

  // --- Selection Handlers ---
  const toggleSelection = (id: string, current: string[], setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(prev => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter(item => item !== id);
      } else {
        if (prev.length >= 10) return prev; // Max 10
        return [...prev, id];
      }
    });
  };

  const handleToggleBackground = (id: string) => toggleSelection(id, selectedBackgroundIds, setSelectedBackgroundIds);
  const handleToggleAccessoryOption = (id: string) => toggleSelection(id, selectedAccessoryOptionIds, setSelectedAccessoryOptionIds);

  // --- Main Try-On Generation ---
  const handleGenerate = async () => {
    if (!modelImage || !clothingImage) {
      setError('모델 사진과 의상 사진은 필수입니다.');
      return;
    }

    if (selectedBackgroundIds.length === 0 || selectedAccessoryOptionIds.length === 0) {
      setError('배경과 추가 악세서리 옵션을 최소 1개 이상 선택해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages(null);

    try {
      // Create combinatorial prompts: Backgrounds x Accessories
      const scenarios: string[] = [];
      
      selectedBackgroundIds.forEach(bgId => {
        const bg = BACKGROUND_OPTIONS.find(b => b.id === bgId);
        selectedAccessoryOptionIds.forEach(accId => {
          const acc = ACCESSORY_OPTIONS.find(a => a.id === accId);
          if (bg && acc) {
            let prompt = `Generate a photorealistic full-body image of this model wearing the provided clothing item. 
            Pose: Standing or walking naturally. 
            Background: ${bg.prompt}. `;
            
            if (acc.id !== 'none') {
              prompt += `Style: The model is also ${acc.prompt}. `;
            }
            
            if (accessoryImage) {
               prompt += `Note: An additional accessory image is provided, include it naturally in the composition. `;
            }

            prompt += `Ensure the clothing and accessories fit naturally with realistic lighting matching the ${bg.name} environment.`;
            scenarios.push(prompt);
          }
        });
      });

      const resultBase64Array = await generateVirtualTryOnImage(modelImage, clothingImage, accessoryImage, scenarios);
      const imageUrls = resultBase64Array.map(base64 => `data:image/png;base64,${base64}`);
      setGeneratedImages(imageUrls);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.';
      if (errorMessage.includes('Requested entity was not found') || errorMessage.includes('API Key is missing')) {
        setHasApiKey(false);
         if ((window as any).aistudio) {
             (window as any).aistudio.openSelectKey();
        }
      }
      setError(`이미지 생성 실패: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const canGenerate = modelImage && clothingImage && !isLoading && selectedBackgroundIds.length > 0 && selectedAccessoryOptionIds.length > 0;

  // Gatekeeper UI for API Key
  if (!hasApiKey) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50 font-sans text-gray-800">
        <Header />
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">API 키가 필요합니다</h2>
            
            {isAiStudio ? (
                <>
                  <p className="text-gray-600 mb-6">
                    서비스를 이용하려면 Google Gemini API 키가 필요합니다.
                  </p>
                  <button 
                    onClick={handleSelectKey}
                    className="w-full px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-colors"
                  >
                    API 키 선택하기
                  </button>
                </>
            ) : (
                <div className="text-left bg-gray-50 text-gray-700 p-5 rounded-lg border border-gray-200 text-sm">
                    <p className="font-bold text-base mb-2 text-indigo-700">⚠️ 배포 환경 설정 안내</p>
                    <p className="mb-3">
                      Netlify의 <strong>Environment variables</strong> 설정이 올바르지 않습니다. <br/>
                      Vite 기반 프로젝트는 보안을 위해 환경변수 이름 앞에 <code>VITE_</code> 접두사가 필수입니다.
                    </p>
                    <ol className="list-decimal pl-5 space-y-2 mb-4">
                      <li>Netlify 대시보드(Site configuration)로 이동합니다.</li>
                      <li><strong>Environment variables</strong> 메뉴를 선택합니다.</li>
                      <li>
                          기존 <code>API_KEY</code> 변수의 이름을 변경(Edit)합니다:
                          <ul className="list-disc pl-5 mt-1 text-xs text-gray-500">
                              <li>변경 전: <span className="line-through text-gray-400">API_KEY</span></li>
                              <li>변경 후: <code className="bg-white px-1 border rounded text-red-600 font-bold">VITE_API_KEY</code></li>
                          </ul>
                      </li>
                      <li>설정 저장 후 <strong>Re-deploy</strong>를 반드시 실행하세요.</li>
                    </ol>
                    <p className="text-xs text-gray-500 text-center">
                      설정을 변경했는데도 이 화면이 뜬다면 브라우저 캐시를 삭제해보세요.
                    </p>
                </div>
            )}

            <div className="mt-6 text-xs text-gray-400">
               <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-indigo-500">
                  Billing Documentation
               </a>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans text-gray-800">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Section 1: Uploaders */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <ImageUploader
              id="model-uploader"
              title="1. 모델 사진"
              description="정면 모델 사진을 업로드하거나 AI로 생성하세요."
              onImageUpload={handleModelImageUpload}
              imageSrc={modelImagePreview}
              onGenerate={handleGenerateModel}
              isGenerating={isGeneratingModel}
              generateLabel="모델 생성"
            />
            <ImageUploader
              id="clothing-uploader"
              title="2. 의상 사진"
              description="입혀보고 싶은 의상 사진을 업로드하거나 생성하세요."
              onImageUpload={handleClothingImageUpload}
              imageSrc={clothingImagePreview}
              onGenerate={handleGenerateClothing}
              isGenerating={isGeneratingClothing}
              generateLabel="의상 생성"
            />
            <ImageUploader
              id="accessory-uploader"
              title="3. 악세서리 사진 (선택)"
              description="추가할 악세서리가 있다면 업로드하거나 생성하세요."
              onImageUpload={handleAccessoryImageUpload}
              imageSrc={accessoryImagePreview}
              onGenerate={handleGenerateAccessory}
              isGenerating={isGeneratingAccessory}
              generateLabel="악세서리 생성"
            />
          </div>

          {/* Section 2: Options */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Background Selection */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-bold text-gray-700 mb-4">4. 배경 선택 (최소 1개 ~ 최대 10개)</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BACKGROUND_OPTIONS.map((bg) => {
                  const isSelected = selectedBackgroundIds.includes(bg.id);
                  return (
                    <button
                      key={bg.id}
                      onClick={() => handleToggleBackground(bg.id)}
                      className={`
                        p-3 rounded-lg border-2 text-sm font-semibold transition-all duration-200
                        flex flex-col items-center justify-center text-center h-20
                        ${isSelected 
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm' 
                          : 'border-gray-200 bg-white text-gray-500 hover:border-indigo-300 hover:bg-gray-50'}
                      `}
                    >
                      <span>{bg.name}</span>
                      {isSelected && <span className="text-xs text-indigo-500">✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accessory Option Selection */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-xl font-bold text-gray-700 mb-4">5. 스타일링 악세서리 선택 (최소 1개 ~ 최대 10개)</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {ACCESSORY_OPTIONS.map((acc) => {
                  const isSelected = selectedAccessoryOptionIds.includes(acc.id);
                  return (
                    <button
                      key={acc.id}
                      onClick={() => handleToggleAccessoryOption(acc.id)}
                      className={`
                        p-3 rounded-lg border-2 text-sm font-semibold transition-all duration-200
                        flex flex-col items-center justify-center text-center h-20
                        ${isSelected 
                          ? 'border-pink-600 bg-pink-50 text-pink-700 shadow-sm' 
                          : 'border-gray-200 bg-white text-gray-500 hover:border-pink-300 hover:bg-gray-50'}
                      `}
                    >
                      <span>{acc.name}</span>
                      {isSelected && <span className="text-xs text-pink-500">✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <div className="text-center mb-8">
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="px-10 py-5 bg-indigo-600 text-white font-bold text-xl rounded-full shadow-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {isLoading 
                ? '이미지 생성 중입니다...' 
                : `피팅 이미지 생성하기 (${selectedBackgroundIds.length * selectedAccessoryOptionIds.length}장)`}
            </button>
            <p className="mt-2 text-sm text-gray-500">
              배경 {selectedBackgroundIds.length}개 × 악세서리 옵션 {selectedAccessoryOptionIds.length}개 = 총 {selectedBackgroundIds.length * selectedAccessoryOptionIds.length}장의 이미지가 생성됩니다.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-center p-4 mb-8 bg-red-100 text-red-700 border border-red-200 rounded-lg">
              <p>{error}</p>
            </div>
          )}

          {/* Results */}
          <ResultDisplay isLoading={isLoading} generatedImages={generatedImages} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
