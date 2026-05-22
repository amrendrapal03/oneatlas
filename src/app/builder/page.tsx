"use client";
import { useState } from "react";
import { useBuilderStore } from "@/store/useBuilderStore";

const MODELS = [
  { id: "gpt-4o", label: "GPT-4o", provider: "OpenAI" },
  { id: "gpt-4o-mini", label: "GPT-4o Mini", provider: "OpenAI" },
  { id: "gemini-pro", label: "Gemini Pro", provider: "Google" },
  { id: "deepseek-chat", label: "DeepSeek", provider: "DeepSeek" },
  { id: "groq-llama", label: "Llama 3", provider: "Groq" },
];

const DEVICE_SIZES = {
  desktop: "w-full",
  tablet: "w-[768px]",
  mobile: "w-[375px]",
};

export default function BuilderPage() {
  const { prompt, setPrompt, selectedModel, setModel, generation, setGeneration, previewDevice, setPreviewDevice } = useBuilderStore();
  const [showModelMenu, setShowModelMenu] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGeneration({ status: "generating", progress: 0, message: "Starting generation..." });
    const steps = [
      { progress: 20, message: "Analyzing your prompt..." },
      { progress: 40, message: "Designing component structure..." },
      { progress: 60, message: "Generating code..." },
      { progress: 80, message: "Building preview..." },
      { progress: 100, message: "Done!" },
    ];
    for (const step of steps) {
      await new Promise((r) => setTimeout(r, 800));
      setGeneration({ progress: step.progress, message: step.message });
    }
    setGeneration({ status: "complete", message: "Ready!" });
  };

  const selectedModelLabel = MODELS.find((m) => m.id === selectedModel)?.label || "GPT-4o Mini";

  return (
    <div className="flex h-[calc(100vh-56px)]">

      {/* LEFT — Prompt Panel */}
      <div className="w-[400px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-1">Describe your tool</h2>
          <p className="text-xs text-gray-400">Tell Atlas what you want to build</p>
        </div>

        <div className="flex-1 p-5 flex flex-col gap-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Build me a CRM dashboard with customer list, revenue chart, and support ticket tracker..."
            aria-label="Describe your tool"
            className="w-full flex-1 min-h-[200px] resize-none border border-gray-200 rounded-xl p-4 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition-all"
          />

          <div className="relative">
            <button
              onClick={() => setShowModelMenu(!showModelMenu)}
              aria-label="Select AI model"
              className="w-full flex items-center justify-between px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:border-indigo-300 transition-colors bg-white"
            >
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
                    <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/>
                  </svg>
                </div>
                {selectedModelLabel}
              </div>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>

            {showModelMenu && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-10">
                {MODELS.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => { setModel(model.id as any); setShowModelMenu(false); }}
                    className={`w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${selectedModel === model.id ? "bg-indigo-50 text-indigo-600" : "text-gray-700"}`}
                  >
                    <span className="font-medium">{model.label}</span>
                    <span className="text-xs text-gray-400">{model.provider}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || generation.status === "generating"}
            aria-label="Generate app with Atlas"
            className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {generation.status === "generating" ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/>
                </svg>
                Generate with Atlas
              </>
            )}
          </button>
        </div>

        {generation.status !== "idle" && (
          <div className="p-5 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-600">{generation.message}</span>
              <span className="text-xs text-gray-400">{generation.progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${generation.progress}%` }}
              />
            </div>
            {generation.status === "complete" && (
              <div className="mt-3 flex items-center gap-2 text-xs text-green-600 font-medium">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 13l4 4L19 7"/>
                </svg>
                Generation complete!
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT — Preview Panel */}
      <div className="flex-1 flex flex-col bg-gray-50">
        <div className="h-12 bg-white border-b border-gray-100 flex items-center justify-between px-5">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {(["desktop", "tablet", "mobile"] as const).map((device) => (
              <button
                key={device}
                onClick={() => setPreviewDevice(device)}
                aria-label={`Switch to ${device} view`}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors capitalize ${
                  previewDevice === device
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {device === "desktop" && "🖥 Desktop"}
                {device === "tablet" && "📱 Tablet"}
                {device === "mobile" && "📲 Mobile"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {generation.status === "complete" && (
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 13l4 4L19 7"/>
                </svg>
                Live Preview
              </button>
            )}
            <button
              aria-label="Deploy project"
              className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
              Deploy
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-start justify-center p-8 overflow-auto">
          <div
            className={`${DEVICE_SIZES[previewDevice]} transition-all duration-300 bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden`}
            style={{ minHeight: "500px" }}
          >
            {generation.status === "idle" && (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center gap-4 text-center p-8">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5">
                    <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Ready to build</h3>
                  <p className="text-sm text-gray-400 max-w-xs">Describe what you want to build on the left and click Generate</p>
                </div>
              </div>
            )}

            {generation.status === "generating" && (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center gap-4">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <div className="text-center">
                  <p className="font-medium text-gray-900">{generation.message}</p>
                  <p className="text-sm text-gray-400 mt-1">{generation.progress}% complete</p>
                </div>
              </div>
            )}

            {generation.status === "complete" && (
              <iframe
                src="about:blank"
                className="w-full h-full min-h-[500px]"
                title="Preview"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}