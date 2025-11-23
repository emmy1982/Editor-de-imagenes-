import React, { useState, useCallback } from 'react';
import { editImageWithGemini, fileToBase64 } from './services/geminiService';
import { AppStatus, GeneratedImage } from './types';
import { LoadingSpinner } from './components/LoadingSpinner';

const App: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("Make this image have a Christmas background behind the girl, looking like a professional photo");
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setGeneratedImage(null);
      setStatus(AppStatus.IDLE);
      setErrorMsg(null);
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!selectedFile || !prompt) return;

    setStatus(AppStatus.LOADING);
    setErrorMsg(null);

    try {
      const base64 = await fileToBase64(selectedFile);
      const result = await editImageWithGemini(base64, selectedFile.type, prompt);

      if (result) {
        setGeneratedImage(result);
        setStatus(AppStatus.SUCCESS);
      } else {
        setErrorMsg("Gemini generated a text response instead of an image. Please try adjusting your prompt.");
        setStatus(AppStatus.ERROR);
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to generate the image. Please try again.");
      setStatus(AppStatus.ERROR);
    }
  }, [selectedFile, prompt]);

  const downloadImage = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage.imageUrl;
      link.download = 'christmas-magic-edit.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-red-100 selection:text-red-900">
      {/* Header */}
      <header className="bg-white border-b border-red-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
              🎄
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">Holiday Magic Editor</h1>
              <p className="text-xs text-slate-500 font-medium">Powered by Gemini 2.5 Flash</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input Controls */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 1. Upload Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold mb-4 text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-sm">1</span>
                Upload Photo
              </h2>
              
              <div className="relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={`border-2 border-dashed rounded-xl p-8 transition-all duration-200 flex flex-col items-center justify-center text-center ${previewUrl ? 'border-red-300 bg-red-50/50' : 'border-slate-300 hover:border-red-400 hover:bg-slate-50'}`}>
                  {previewUrl ? (
                    <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden shadow-inner bg-slate-100">
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-medium">
                        Click to Change
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-slate-700">Click to upload photo</p>
                      <p className="text-xs text-slate-500 mt-1">JPG, PNG supported</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Prompt Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold mb-4 text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-sm">2</span>
                Magic Instructions
              </h2>
              
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-600">What should we change?</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none text-sm leading-relaxed resize-none h-32 placeholder:text-slate-400"
                  placeholder="Describe your holiday edit..."
                />
                <div className="flex gap-2 flex-wrap">
                  <button 
                    onClick={() => setPrompt("Make this image have a Christmas background behind the girl, looking like a professional photo")}
                    className="px-3 py-1 bg-green-50 text-green-700 text-xs rounded-full border border-green-200 hover:bg-green-100 transition-colors"
                  >
                    Use Recommended Prompt
                  </button>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={!selectedFile || !prompt || status === AppStatus.LOADING}
                className={`w-full mt-6 py-3.5 px-4 rounded-xl font-bold text-white shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0
                  ${!selectedFile || !prompt || status === AppStatus.LOADING 
                    ? 'bg-slate-300 shadow-none cursor-not-allowed' 
                    : 'bg-gradient-to-r from-red-600 to-red-500 hover:shadow-red-200 shadow-red-100'
                  }`}
              >
                {status === AppStatus.LOADING ? 'Creating Magic...' : 'Generate Holiday Photo'}
              </button>
              
              {errorMsg && (
                <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg text-xs text-red-600">
                  {errorMsg}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Output */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-full min-h-[500px] flex flex-col">
              <h2 className="text-lg font-semibold mb-4 text-slate-800">Result</h2>
              
              <div className="flex-1 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center overflow-hidden relative">
                
                {status === AppStatus.IDLE && !generatedImage && (
                  <div className="text-center p-8">
                    <div className="w-20 h-20 bg-slate-200 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl opacity-50">
                      🎁
                    </div>
                    <p className="text-slate-400 font-medium">Upload an image and click generate<br/>to see the magic happen</p>
                  </div>
                )}

                {status === AppStatus.LOADING && (
                  <LoadingSpinner />
                )}

                {(status === AppStatus.SUCCESS || generatedImage) && generatedImage && (
                  <div className="relative w-full h-full flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
                     <img 
                      src={generatedImage.imageUrl} 
                      alt="Generated Christmas Scene" 
                      className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Action Bar */}
              {(status === AppStatus.SUCCESS || generatedImage) && (
                <div className="mt-6 flex justify-end gap-3">
                  <button 
                    onClick={() => {
                        setGeneratedImage(null);
                        setStatus(AppStatus.IDLE);
                    }}
                    className="px-4 py-2 text-slate-600 font-medium hover:text-slate-900 transition-colors"
                  >
                    Clear
                  </button>
                  <button 
                    onClick={downloadImage}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 shadow-lg shadow-green-100 transition-all flex items-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M12 12.75l-3-3m0 0 3-3m-3 3h7.5" transform="rotate(-90 12 12)" />
                    </svg>
                    Download Photo
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;