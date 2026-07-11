import { useState, useEffect } from "react";
import { 
  Settings, 
  Terminal, 
  Sparkles, 
  CheckCircle, 
  XCircle, 
  Copy, 
  HelpCircle, 
  Globe, 
  Key, 
  Cpu, 
  FileCode, 
  Play, 
  RefreshCw, 
  ArrowRight, 
  Check, 
  ShieldAlert,
  Sliders,
  Lock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Input states
  const [endpoint, setEndpoint] = useState("https://maas-api.cn-huabei-1.xf-yun.com/v2");
  const [modelId, setModelId] = useState("xopqwen36v35b");
  const [bindingApp, setBindingApp] = useState("fe4f91b5");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [authMode, setAuthMode] = useState<"combine" | "key" | "secret">("combine");

  // App domain for copy-paste instructions
  const [appUrl, setAppUrl] = useState("");

  useEffect(() => {
    // Dynamically retrieve the current location base for the proxy URL
    if (typeof window !== "undefined") {
      setAppUrl(window.location.origin);
    }
  }, []);

  // UI/Interactive states
  const [activeTab, setActiveTab] = useState<"tutorial" | "tester" | "proxy">("tester");
  const [copiedText, setCopiedText] = useState<string | null>(null);
  
  // Test loading & results
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<any | null>(null);
  const [testSuccess, setTestSuccess] = useState<boolean | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const runConnectionTest = async () => {
    if (!apiKey) {
      alert("请输入 API Key 才能进行接口测试。");
      return;
    }

    setIsTesting(true);
    setTestResult(null);
    setTestSuccess(null);

    try {
      const response = await fetch("/api/test-maas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          endpoint,
          modelId,
          apiKey,
          apiSecret,
          authMode
        })
      });

      const data = await response.json();
      setIsTesting(false);
      
      if (response.ok && data.success) {
        setTestSuccess(true);
        setTestResult(data.data);
      } else {
        setTestSuccess(false);
        setTestResult(data);
      }
    } catch (err: any) {
      setIsTesting(false);
      setTestSuccess(false);
      setTestResult({ error: err.message || "请求失败，无法连接到代服务器" });
    }
  };

  // CC Switch Custom Provider JSON snippet
  const ccSwitchConfigJson = JSON.stringify({
    name: "Xunfei_MaaS",
    endpoint: endpoint,
    apiKey: authMode === "combine" 
      ? `${apiKey || "YOUR_API_KEY"}:${apiSecret || "YOUR_API_SECRET"}` 
      : authMode === "secret" 
        ? (apiSecret || "YOUR_API_SECRET") 
        : (apiKey || "YOUR_API_KEY"),
    models: [modelId],
    type: "openai"
  }, null, 2);

  return (
    <div className="min-h-screen bg-[#F4F4F4] text-[#1A1A1A] font-sans selection:bg-neutral-250 selection:text-[#1A1A1A]">
      {/* Top Banner Accent */}
      <div className="h-1 bg-[#1A1A1A] w-full" id="banner-accent" />

      {/* Main Grid Wrapper */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" id="main-container">
        
        {/* Header Block */}
        <header className="mb-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-[#E0E0E0]" id="app-header">
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2 text-[#666] font-mono text-xs tracking-widest uppercase mb-1">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Developer Assistant Platform</span>
            </div>
            <h1 className="text-3xl font-serif italic text-[#1A1A1A] sm:text-4xl">
              Xunfei Xingchen ➔ <span className="text-neutral-500 font-sans not-italic font-bold tracking-tight">CC Switch</span> Bridge Gateway
            </h1>
            <p className="mt-2 text-[#666] text-sm max-w-2xl leading-relaxed">
              将讯飞星辰 Qwen 模型 API 服务完美的配置到 CC Switch 工具里，将其包装封装成 Claude Code 强力识别的 OpenAI &amp; Anthropic 规范兼容格式。
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white border border-[#E0E0E0] rounded-sm px-5 py-3 shadow-sm" id="status-card">
            <div className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </div>
            <div className="text-left font-mono">
              <p className="text-[10px] font-bold text-[#AAA] tracking-widest uppercase">PROXY NODE STATUS</p>
              <p className="text-xs font-bold text-green-600">ONLINE &amp; RUNNING</p>
            </div>
          </div>
        </header>

        {/* Outer Bento Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="grid-content">
          
          {/* Left Column - Configurations Panel (5 Cols) */}
          <section className="lg:col-span-5 flex flex-col gap-6" id="input-config-panel">
            <div className="bg-white border border-[#E0E0E0] rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-6 border-b border-[#F4F4F4] pb-4" id="config-title">
                <Settings className="h-4.5 w-4.5 text-[#1A1A1A]" />
                <h2 className="text-md font-serif italic text-[#1A1A1A]">1. 配置讯飞星辰服务信息</h2>
              </div>

              {/* Form elements */}
              <div className="space-y-5" id="form-fields">
                
                {/* Endpoint Input */}
                <div>
                  <label className="block text-xs font-bold text-[#666] uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>MaaS 接口地址 (URL)</span>
                    <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 text-[9px] font-bold uppercase rounded border border-blue-200">HTTP V2</span>
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-2.5 h-4 w-4 text-[#AAA]" />
                    <input 
                      type="text" 
                      className="w-full bg-[#F9F9F9] border border-[#DDD] text-[#1A1A1A] placeholder-neutral-400 pl-10 pr-4 py-2 text-sm font-mono rounded focus:outline-none focus:border-[#1A1A1A] transition-colors"
                      value={endpoint}
                      onChange={(e) => setEndpoint(e.target.value)}
                      placeholder="https://maas-api.cn-huabei-1.xf-yun.com/v2"
                    />
                  </div>
                </div>

                {/* Model ID Input */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#666] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Cpu className="h-3.5 w-3.5 text-[#AAA]" />
                      <span>Model ID</span>
                    </label>
                    <input 
                      type="text" 
                      className="w-full bg-[#F9F9F9] border border-[#DDD] text-[#1A1A1A] placeholder-neutral-400 px-3 py-2 text-sm font-mono rounded focus:outline-none focus:border-[#1A1A1A] transition-colors"
                      value={modelId}
                      onChange={(e) => setModelId(e.target.value)}
                      placeholder="xopqwen36v35b"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#666] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <span>绑定应用 ID</span>
                    </label>
                    <input 
                      type="text" 
                      className="w-full bg-[#F9F9F9] border border-[#DDD] text-[#1A1A1A] placeholder-neutral-400 px-3 py-2 text-sm font-mono rounded focus:outline-none focus:border-[#1A1A1A] transition-colors"
                      value={bindingApp}
                      onChange={(e) => setBindingApp(e.target.value)}
                      placeholder="fe4f91b5"
                    />
                  </div>
                </div>

                {/* Custom Token Auth Format Selection */}
                <div>
                  <label className="block text-xs font-bold text-[#666] uppercase tracking-wider mb-2">
                    认证方式 / Token 封装模式
                  </label>
                  <div className="grid grid-cols-3 gap-2 bg-[#F4F4F4] p-1 rounded border border-[#E0E0E0]">
                    <button 
                      type="button"
                      onClick={() => setAuthMode("combine")}
                      className={`text-xs py-1.5 px-2 rounded transition-all ${authMode === "combine" ? "bg-white text-[#1A1A1A] border border-[#DDD] shadow-sm font-semibold" : "text-[#666] hover:text-[#1A1A1A]"}`}
                    >
                      Key:Secret
                    </button>
                    <button 
                      type="button"
                      onClick={() => setAuthMode("key")}
                      className={`text-xs py-1.5 px-2 rounded transition-all ${authMode === "key" ? "bg-white text-[#1A1A1A] border border-[#DDD] shadow-sm font-semibold" : "text-[#666] hover:text-[#1A1A1A]"}`}
                    >
                      API Key
                    </button>
                    <button 
                      type="button"
                      onClick={() => setAuthMode("secret")}
                      className={`text-xs py-1.5 px-2 rounded transition-all ${authMode === "secret" ? "bg-white text-[#1A1A1A] border border-[#DDD] shadow-sm font-semibold" : "text-[#666] hover:text-[#1A1A1A]"}`}
                    >
                      Secret Only
                    </button>
                  </div>
                </div>

                {/* API Key Input */}
                <div>
                  <label className="block text-xs font-bold text-[#666] uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Xunfei API Key</span>
                    <Key className="h-3.5 w-3.5 text-[#AAA]" />
                  </label>
                  <input 
                    type="password" 
                    className="w-full bg-[#F9F9F9] border border-[#DDD] text-[#1A1A1A] placeholder-neutral-400 px-3 py-2 text-sm font-mono rounded focus:outline-none focus:border-[#1A1A1A] transition-colors"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="请输入星辰平台的 APIKey ..."
                  />
                </div>

                {/* API Secret Input */}
                {authMode !== "key" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <label className="block text-xs font-bold text-[#666] uppercase tracking-wider mb-2 flex items-center justify-between">
                      <span>Xunfei API Secret</span>
                      <Lock className="h-3.5 w-3.5 text-[#AAA]" />
                    </label>
                    <input 
                      type="password" 
                      className="w-full bg-[#F9F9F9] border border-[#DDD] text-[#1A1A1A] placeholder-neutral-400 px-3 py-2 text-sm font-mono rounded focus:outline-none focus:border-[#1A1A1A] transition-colors"
                      value={apiSecret}
                      onChange={(e) => setApiSecret(e.target.value)}
                      placeholder="请输入秘钥 APISecret / Passphrase ..."
                    />
                  </motion.div>
                )}

              </div>
            </div>

            {/* Quick Context Tips */}
            <div className="bg-white border border-[#E0E0E0] rounded-lg p-5 shadow-sm flex gap-4">
              <ShieldAlert className="h-6 w-6 text-[#1A1A1A] flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-[#1A1A1A]">安全储存保证</h4>
                <p className="text-xs text-[#666] mt-1 leading-relaxed">
                  您的 API Key 和密钥仅会被发送到当前在 Cloud Run 中安全运行的私有后端实例。该实例仅用于运行接口连通性测试以及您在本地调试时代理中转翻译。所有数据不会通过任何外部无关系统。
                </p>
              </div>
            </div>
          </section>

          {/* Right Column - Workspaces & Outputs Panel (7 Cols) */}
          <main className="lg:col-span-7 flex flex-col gap-6" id="workspaces-panel">
            
            {/* Tab selects */}
            <div className="flex border border-[#E0E0E0] bg-white p-1 rounded-lg shadow-sm" id="tabs">
              <button
                onClick={() => setActiveTab("tester")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold uppercase tracking-wider rounded transition-all ${activeTab === "tester" ? "bg-[#1A1A1A] text-white shadow-sm" : "text-[#666] hover:bg-[#F9F9F9] hover:text-[#1A1A1A]"}`}
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>2. 诊断与连通测试</span>
              </button>
              <button
                onClick={() => setActiveTab("tutorial")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold uppercase tracking-wider rounded transition-all ${activeTab === "tutorial" ? "bg-[#1A1A1A] text-white shadow-sm" : "text-[#666] hover:bg-[#F9F9F9] hover:text-[#1A1A1A]"}`}
              >
                <FileCode className="h-3.5 w-3.5" />
                <span>3. CC Switch 配置生成</span>
              </button>
              <button
                onClick={() => setActiveTab("proxy")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold uppercase tracking-wider rounded transition-all ${activeTab === "proxy" ? "bg-[#1A1A1A] text-white shadow-sm" : "text-[#666] hover:bg-[#F9F9F9] hover:text-[#1A1A1A]"}`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>4. 代理隧道 &amp; Claude Code</span>
              </button>
            </div>

            {/* TAB CONTENT AREA */}
            <div className="bg-white border border-[#E0E0E0] rounded-lg p-6 flex-1 shadow-sm min-h-[500px] flex flex-col justify-between" id="tab-content">
              
              <AnimatePresence mode="wait">
                
                {/* 1. TESTER TAB */}
                {activeTab === "tester" && (
                  <motion.div
                    key="tester"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex-1 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#F4F4F4]">
                        <h3 className="text-md font-serif italic text-[#1A1A1A] flex items-center gap-2">
                          <Play className="h-4 w-4 text-[#1A1A1A]" />
                          <span>一键验证您的接口连接性</span>
                        </h3>
                        <span className="text-[10px] font-mono tracking-wider text-[#999] uppercase font-bold">POST /api/test-maas</span>
                      </div>
                      
                      <p className="text-sm text-[#666] mb-6 leading-relaxed">
                        点击连通测试后，后端服务会拼接您的认证 Key/Secret，向讯飞星辰的 Qwen 实例调测一次微型对话，自动校验授权通过性与响应格式。
                      </p>

                      <div className="space-y-4 mb-6">
                        <div className="bg-[#F9F9F9] rounded border border-[#E0E0E0] p-4 font-mono text-xs text-[#333]">
                          <div className="flex justify-between text-[#999] uppercase tracking-wider font-bold pb-2 mb-2 border-b border-[#E5E5E5]">
                            <span>请求诊断指标</span>
                            <span>PARAMS/HEADER</span>
                          </div>
                          <p className="mb-1"><span className="text-neutral-500 font-semibold">Target Endpoint</span>: {endpoint}/chat/completions</p>
                          <p className="mb-1"><span className="text-neutral-500 font-semibold">Target Model</span>: {modelId}</p>
                          <p><span className="text-neutral-500 font-semibold">Authorization Format</span>: Bearer {authMode === "combine" ? "APIKey:APISecret" : authMode === "secret" ? "APISecret" : "APIKey"}</p>
                        </div>

                        {/* Test Status Indicator */}
                        {testSuccess !== null && (
                          <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className={`p-4 rounded border ${testSuccess ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"}`}
                          >
                            <div className="flex items-start gap-3">
                              {testSuccess ? (
                                <CheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
                              )}
                              <div className="text-xs">
                                <p className="font-bold mb-1 text-sm">{testSuccess ? "连通测试成功！" : "连通测试失败"}</p>
                                {testSuccess ? (
                                  <p className="text-neutral-600 leading-relaxed">
                                    您的密钥通过认证，讯飞 MaaS 接口返回了合规包。您可以放心地将本套参数填入 CC Switch config 或当做代理中继源使用。
                                  </p>
                                ) : (
                                  <p className="text-rose-700 leading-relaxed font-mono">
                                    错误信息: {testResult?.error || JSON.stringify(testResult)}
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {/* Text Choice Box */}
                        {testSuccess && testResult?.choices?.[0]?.message?.content && (
                          <div className="bg-[#F9F9F9] p-4 rounded border border-emerald-200">
                            <span className="text-xs text-emerald-700 font-mono font-semibold block mb-1">MaaS 返回信息：</span>
                            <p className="text-sm font-semibold text-[#1A1A1A]">{testResult?.choices?.[0]?.message?.content}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isTesting}
                      onClick={runConnectionTest}
                      className="w-full bg-[#1A1A1A] hover:bg-[#333] active:bg-[#000] text-white text-xs font-semibold py-3.5 px-4 uppercase tracking-widest rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center justify-center gap-2"
                    >
                      {isTesting ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin text-white" />
                          <span>正在测试连接... 正在向 MaaS 握手</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 text-white" />
                          <span>建立握手诊断 ➔</span>
                        </>
                      )}
                    </button>
                  </motion.div>
                )}

                {/* 2. CC SWITCH TUTORIAL TAB */}
                {activeTab === "tutorial" && (
                  <motion.div
                    key="tutorial"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex-1 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#F4F4F4]">
                        <h3 className="text-md font-serif italic text-[#1A1A1A] flex items-center gap-2">
                          <FileCode className="h-4 w-4 text-[#1A1A1A]" />
                          <span>快速在 CC Switch (GUI) 注册自定义提供商</span>
                        </h3>
                        <span className="px-2 py-0.5 bg-zinc-100 text-zinc-700 border border-zinc-200 text-[10px] font-bold uppercase rounded">CONFIG GENERATOR</span>
                      </div>

                      <p className="text-sm text-[#666] mb-6 leading-relaxed">
                        CC Switch 包含图形面板及本地配置文件，通过将您的配方写入其配置文件中，您可以无缝切换当前 AI Coding subagent (如 Claude Code) 的引擎。
                      </p>

                      <div className="space-y-4">
                        {/* CC Switch GUI Step */}
                        <div className="bg-[#F9F9F9] p-4 rounded border border-[#E0E0E0]">
                          <h4 className="text-xs font-mono uppercase text-[#1A1A1A] font-bold mb-3 flex items-center gap-1.5">
                            <span className="h-4 w-4 bg-[#1A1A1A] rounded-sm flex items-center justify-center text-[9px] font-bold text-white">1</span>
                            <span>桌面端 GUI 新建步骤</span>
                          </h4>
                          <ol className="text-xs text-[#555] space-y-1.5 list-disc pl-4">
                            <li>启动 CC Switch 桌端应用，进入左侧 <span className="text-[#1A1A1A] font-semibold">Settings ➔ Provider Management</span></li>
                            <li>点击右上角 <span className="text-neutral-800 font-bold">"Add Custom Provider"</span></li>
                            <li>配置名称 (Provider Name) 输入 <span className="text-[#1A1A1A] font-semibold">Xunfei_MaaS</span></li>
                            <li>接口端点 (Endpoint) 输入: <span className="text-zinc-600 font-mono">{endpoint}</span></li>
                            <li>API Key 选框处直接贴入生成的 Token。</li>
                            <li>在 Models 列表中添加一行: <span className="text-[#1A1A1A] font-mono font-semibold">{modelId}</span></li>
                          </ol>
                        </div>

                        {/* CC Switch Local Profile Path */}
                        <div className="bg-[#F9F9F9] p-4 rounded border border-[#E0E0E0]">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-mono uppercase text-[#1A1A1A] font-bold flex items-center gap-1.5">
                              <span className="h-4 w-4 bg-[#1A1A1A] rounded-sm flex items-center justify-center text-[9px] font-bold text-white">2</span>
                              <span>本地配置代码 profiles.json 格式</span>
                            </h4>
                            <button
                              onClick={() => handleCopy(ccSwitchConfigJson, "snippet")}
                              className="text-xs text-neutral-500 hover:text-[#1A1A1A] flex items-center gap-1 font-semibold"
                            >
                              {copiedText === "snippet" ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                              <span>{copiedText === "snippet" ? "已复制" : "复制"}</span>
                            </button>
                          </div>
                          <pre className="text-xs font-mono bg-[#1A1A1A] text-[#00FF41] p-4 rounded shadow-inner overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-[160px]">
                            {ccSwitchConfigJson}
                          </pre>
                        </div>

                        {/* Location Help */}
                        <div className="bg-white p-3.5 rounded border border-[#DDD] text-xs text-[#666] font-mono">
                          <span className="text-[#1A1A1A] font-bold flex items-center gap-1 mb-1">
                            <HelpCircle className="h-3.5 w-3.5" />
                            <span>本地配置文件位置：</span>
                          </span>
                          <p>• Windows: <code className="text-neutral-700 bg-neutral-100 px-1 rounded">%APPDATA%\cc-switch\configs.json</code></p>
                          <p className="mt-1">• macOS: <code className="text-neutral-700 bg-neutral-100 px-1 rounded">~/Library/Application Support/cc-switch/configs.json</code></p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. PROXY TUNNEL TAB */}
                {activeTab === "proxy" && (
                  <motion.div
                    key="proxy"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex-1 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#F4F4F4]">
                        <h3 className="text-md font-serif italic text-[#1A1A1A] flex items-center gap-2">
                          <Terminal className="h-4 w-4 text-[#1A1A1A]" />
                          <span>利用当前网关隧道桥接 Claude Code 🚀</span>
                        </h3>
                        <span className="px-2 py-0.5 bg-purple-50 text-purple-600 border border-purple-200 text-[10px] font-bold uppercase rounded">DIRECT ANTHROPIC PROXY</span>
                      </div>

                      <p className="text-sm text-[#666] mb-6 leading-relaxed">
                        本容器后端实现了完整的 <strong className="text-[#1A1A1A] font-semibold">Anthropic Messages AI 规范解析代理</strong>。您甚至不需经过任何本地转换，直接在您本地的终端上设置环境变量，让本地的 <code className="text-neutral-800 bg-neutral-150 px-1 rounded">claude</code> 引擎流量投射到本项目网关：
                      </p>

                      <div className="space-y-4">
                        {/* Terminal Command Snippet */}
                        <div className="bg-[#F9F9F9] p-4 rounded border border-[#E0E0E0]">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-mono text-[#666] uppercase font-bold">终端命令命令行 (MacOS / Linux)</span>
                            <button
                              onClick={() => {
                                const payloadStr = `export ANTHROPIC_BASE_URL="${appUrl || "https://your-applet-url.com"}/api/v1"\nexport ANTHROPIC_API_KEY="${authMode === "combine" ? `${apiKey || "your_apiKey"}:${apiSecret || "your_apiSecret"}` : apiKey || "your_apiKey"}"\nexport CLAUDE_API_KEY="${authMode === "combine" ? `${apiKey || "your_apiKey"}:${apiSecret || "your_apiSecret"}` : apiKey || "your_apiKey"}"\n# 运行 \nclaude`;
                                handleCopy(payloadStr, "cmd");
                              }}
                              className="text-xs text-neutral-500 hover:text-[#1A1A1A] flex items-center gap-1 font-semibold"
                            >
                              {copiedText === "cmd" ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                              <span>{copiedText === "cmd" ? "已复制" : "复制"}</span>
                            </button>
                          </div>
                          
                          <pre className="text-xs font-mono bg-[#1A1A1A] text-[#00FF41] p-4 rounded shadow-inner overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-[160px]">
                            <span className="text-neutral-500"># ❶ 在当前终端开启桥接寻址代理</span>{"\n"}
                            export ANTHROPIC_BASE_URL="{appUrl}/api/v1"{"\n"}
                            <span className="text-neutral-500">{"\n"}# ❷ 配置传递给网关的授权令牌 (网关将自动用其解析为 Xunfei MaaS headers)</span>{"\n"}
                            export ANTHROPIC_API_KEY="{authMode === "combine" ? (apiKey ? `${apiKey}:${apiSecret}` : "your_apiKey:your_apiSecret") : (apiKey || "your_apiKey")}"{"\n"}
                            export CLAUDE_API_KEY="{authMode === "combine" ? (apiKey ? `${apiKey}:${apiSecret}` : "your_apiKey:your_apiSecret") : (apiKey || "your_apiKey")}"{"\n"}
                            {"\n"}
                            <span className="text-neutral-500"># ❸ 启动 Claude Code CLI 端！已完美挂接讯飞 MaaS 引擎。</span>{"\n"}
                            claude
                          </pre>
                        </div>

                        {/* Explanation block */}
                        <div className="bg-[#F9F9F9] border border-[#E0E0E0] p-4 rounded-lg text-xs text-[#555] space-y-2">
                          <div className="flex items-center gap-1.5 text-[#1A1A1A] font-bold mb-1">
                            <Cpu className="h-4 w-4" />
                            <span>网关自动转写服务核心逻辑：</span>
                          </div>
                          <p>
                            ❶ <strong className="text-[#1A1A1A] font-semibold">请求格式转译</strong>: 拦截 Claude Code 发送的 Anthropic Messages 消息数据包，提取并转换为 OpenAI Chat-Completions 标准格式。
                          </p>
                          <p>
                            ❷ <strong className="text-[#1A1A1A] font-semibold">指令注入 (System Prompt)</strong>: 将 Anthropic 单独字段中的 <span className="text-neutral-800 font-mono">system</span> 字段完美归并为 OpenAI `messages` 首行的 <span className="text-neutral-800 font-mono">system role</span> 序列。
                          </p>
                          <p>
                            ❸ <strong className="text-[#1A1A1A] font-semibold">高效流式传输 (SSE)</strong>: 双向转换 OpenAI 响应流，输出合规的 Anthropic Event-Source 块，确保在 Claude Code 中依然享有学术级渐变生成的终端闪缩体验。
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>

              {/* Sub status line indicators */}
              <div className="mt-8 pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-[10px] font-mono text-[#999] tracking-widest uppercase font-bold" id="diagnostic-footer">
                <span className="flex items-center gap-1">
                  <Cpu className="h-3.5 w-3.5 text-[#999]" />
                  <span>TARGET CHASSIS : {modelId || "xopqwen36v35b"}</span>
                </span>
                <span>Node Service Port: 3000</span>
              </div>

            </div>

          </main>

        </div>

      </div>

      {/* Footer credits content */}
      <footer className="mt-20 px-8 py-4 bg-white border-t border-[#E0E0E0] flex flex-col sm:flex-row justify-between items-center text-[10px] font-medium text-[#AAA] uppercase tracking-widest gap-2" id="site-footer">
        <div className="flex gap-4">
          <span>Local Node: 127.0.0.1:3000</span>
          <span>Format: OpenAI/v1 Proxy</span>
        </div>
        <div className="flex gap-4">
          <span className="text-[#666]">Engine Status: Active</span>
          <span className="text-[#666]">CPU: 0.2%</span>
        </div>
      </footer>

    </div>
  );
}
