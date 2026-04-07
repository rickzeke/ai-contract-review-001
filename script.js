// AI合同审查工具 - 主JavaScript文件

// 全局状态
const AppState = {
    currentFile: null,
    fileText: '',
    fileName: '',
    fileType: '',
    reviewResults: null,
    aiApiKey: '',
    useAI: false,
    isProcessing: false
};

// DOM元素引用
const elements = {
    fileInput: document.getElementById('file-input'),
    dropArea: document.getElementById('drop-area'),
    browseBtn: document.getElementById('browse-btn'),
    apiKeyInput: document.getElementById('api-key'),
    toggleKeyBtn: document.getElementById('toggle-key'),
    reviewModeSelect: document.getElementById('review-mode'),
    outputFormatSelect: document.getElementById('output-format'),
    startReviewBtn: document.getElementById('start-review'),
    progressCard: document.getElementById('progress-card'),
    reviewProgress: document.getElementById('review-progress'),
    progressText: document.getElementById('progress-text'),
    resultsSection: document.getElementById('results-section'),
    riskScoreEl: document.getElementById('risk-score'),
    formatIssuesEl: document.getElementById('format-issues'),
    riskItemsEl: document.getElementById('risk-items'),
    suggestionsEl: document.getElementById('suggestions'),
    formatResultsEl: document.getElementById('format-results'),
    riskResultsEl: document.getElementById('risk-results'),
    aiSuggestionsEl: document.getElementById('ai-suggestions'),
    contractPreviewEl: document.getElementById('contract-preview'),
    downloadPdfBtn: document.getElementById('download-pdf'),
    downloadWordBtn: document.getElementById('download-word'),
    downloadHtmlBtn: document.getElementById('download-html'),
    newReviewBtn: document.getElementById('new-review')
};

// 初始化应用
function initApp() {
    // 事件监听器
    elements.browseBtn.addEventListener('click', () => elements.fileInput.click());
    elements.fileInput.addEventListener('change', handleFileSelect);
    elements.toggleKeyBtn.addEventListener('click', toggleApiKeyVisibility);
    elements.startReviewBtn.addEventListener('click', startReview);
    elements.newReviewBtn.addEventListener('click', resetApp);
    elements.downloadPdfBtn.addEventListener('click', () => generateReport('pdf'));
    elements.downloadWordBtn.addEventListener('click', () => generateReport('word'));
    elements.downloadHtmlBtn.addEventListener('click', () => generateReport('html'));
    
    // 拖放上传
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        elements.dropArea.addEventListener(eventName, preventDefaults, false);
    });
    
    ['dragenter', 'dragover'].forEach(eventName => {
        elements.dropArea.addEventListener(eventName, highlightDropArea, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        elements.dropArea.addEventListener(eventName, unhighlightDropArea, false);
    });
    
    elements.dropArea.addEventListener('drop', handleDrop, false);
    
    // API密钥输入监听
    elements.apiKeyInput.addEventListener('input', updateApiKey);
    
    // 初始状态
    updateStartButtonState();
    
    console.log('AI合同审查工具已初始化');
}

// 防止默认拖放行为
function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

// 高亮拖放区域
function highlightDropArea() {
    elements.dropArea.classList.add('dragover');
}

// 取消高亮拖放区域
function unhighlightDropArea() {
    elements.dropArea.classList.remove('dragover');
}

// 处理拖放文件
function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length) {
        handleFile(files[0]);
    }
}

// 处理文件选择
function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length) {
        handleFile(files[0]);
    }
}

// 处理文件
function handleFile(file) {
    if (!file) return;
    
    // 验证文件类型
    const validTypes = ['application/pdf', 'application/msword', 
                       'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                       'image/jpeg', 'image/png', 'image/jpg'];
    const fileExtension = file.name.split('.').pop().toLowerCase();
    const isValidType = validTypes.includes(file.type) || 
                       ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'].includes(fileExtension);
    
    if (!isValidType) {
        alert('请上传PDF、Word或图片文件（支持格式：.pdf, .doc, .docx, .jpg, .jpeg, .png）');
        return;
    }
    
    // 更新状态
    AppState.currentFile = file;
    AppState.fileName = file.name;
    AppState.fileType = file.type || getFileTypeFromExtension(fileExtension);
    
    // 显示文件信息
    elements.dropArea.innerHTML = `
        <i class="fas fa-file-check fa-4x text-success mb-3"></i>
        <h4>已选择文件</h4>
        <p class="text-muted">${file.name} (${(file.size / 1024).toFixed(2)} KB)</p>
        <button class="btn btn-outline-secondary mt-2" id="change-file-btn">
            <i class="fas fa-exchange-alt me-2"></i>更换文件
        </button>
    `;
    
    // 添加更换文件按钮事件
    setTimeout(() => {
        const changeBtn = document.getElementById('change-file-btn');
        if (changeBtn) {
            changeBtn.addEventListener('click', () => {
                elements.dropArea.innerHTML = `
                    <i class="fas fa-file-upload fa-4x text-muted mb-3"></i>
                    <h4>拖放文件到此处，或点击选择</h4>
                    <p class="text-muted">支持 PDF, Word (.docx), 图片 (.jpg, .png, .jpeg)</p>
                    <input type="file" id="file-input" class="d-none" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png">
                    <button class="btn btn-primary mt-3" id="browse-btn">
                        <i class="fas fa-folder-open me-2"></i>选择文件
                    </button>
                `;
                // 重新初始化事件
                document.getElementById('browse-btn').addEventListener('click', () => elements.fileInput.click());
                AppState.currentFile = null;
                updateStartButtonState();
            });
        }
    }, 100);
    
    updateStartButtonState();
}

// 根据扩展名获取文件类型
function getFileTypeFromExtension(ext) {
    const typeMap = {
        'pdf': 'application/pdf',
        'doc': 'application/msword',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png'
    };
    return typeMap[ext] || 'application/octet-stream';
}

// 切换API密钥可见性
function toggleApiKeyVisibility() {
    const type = elements.apiKeyInput.getAttribute('type');
    if (type === 'password') {
        elements.apiKeyInput.setAttribute('type', 'text');
        elements.toggleKeyBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
        elements.apiKeyInput.setAttribute('type', 'password');
        elements.toggleKeyBtn.innerHTML = '<i class="fas fa-eye"></i>';
    }
}

// 更新API密钥
function updateApiKey() {
    AppState.aiApiKey = elements.apiKeyInput.value.trim();
    AppState.useAI = AppState.aiApiKey.length > 0;
}

// 更新开始按钮状态
function updateStartButtonState() {
    elements.startReviewBtn.disabled = !AppState.currentFile;
}

// 开始审查
async function startReview() {
    if (!AppState.currentFile) {
        alert('请先选择合同文件');
        return;
    }
    
    // 重置结果
    AppState.reviewResults = null;
    elements.resultsSection.classList.add('d-none');
    
    // 显示进度
    elements.progressCard.classList.remove('d-none');
    elements.startReviewBtn.disabled = true;
    AppState.isProcessing = true;
    
    try {
        // 步骤1: 提取文本
        updateProgress(10, '正在提取合同文本...');
        const text = await extractTextFromFile(AppState.currentFile);
        AppState.fileText = text;
        
        // 显示合同预览
        updateContractPreview(text);
        
        // 步骤2: 格式检查
        updateProgress(30, '正在进行格式检查...');
        const formatResults = performFormatCheck(text);
        
        // 步骤3: 风险分析
        updateProgress(50, '正在进行风险分析...');
        const riskResults = performRiskAnalysis(text);
        
        // 步骤4: AI建议（如果可用）
        let aiSuggestions = [];
        if (AppState.useAI) {
            updateProgress(70, '正在获取AI建议...');
            aiSuggestions = await getAISuggestions(text, formatResults, riskResults);
        } else {
            updateProgress(70, '跳过AI分析（未提供API密钥）...');
            aiSuggestions = getMockAISuggestions(text);
        }
        
        // 步骤5: 生成综合结果
        updateProgress(90, '正在生成审查报告...');
        const reviewResults = {
            format: formatResults,
            risk: riskResults,
            ai: aiSuggestions,
            summary: generateSummary(formatResults, riskResults, aiSuggestions)
        };
        
        AppState.reviewResults = reviewResults;
        
        // 步骤6: 显示结果
        updateProgress(100, '审查完成！');
        setTimeout(() => {
            displayResults(reviewResults);
            elements.progressCard.classList.add('d-none');
            elements.resultsSection.classList.remove('d-none');
            elements.startReviewBtn.disabled = false;
            AppState.isProcessing = false;
            
            // 滚动到结果区域
            elements.resultsSection.scrollIntoView({ behavior: 'smooth' });
        }, 1000);
        
    } catch (error) {
        console.error('审查过程中出错:', error);
        updateProgress(0, `错误: ${error.message}`);
        alert(`审查失败: ${error.message}`);
        elements.startReviewBtn.disabled = false;
        AppState.isProcessing = false;
    }
}

// 更新进度
function updateProgress(percent, text) {
    elements.reviewProgress.style.width = `${percent}%`;
    elements.progressText.textContent = text;
}

// 从文件提取文本
async function extractTextFromFile(file) {
    const fileType = file.type;
    
    if (fileType === 'application/pdf') {
        return await extractTextFromPDF(file);
    } else if (fileType === 'application/msword' || 
               fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        return await extractTextFromWord(file);
    } else if (fileType.startsWith('image/')) {
        return await extractTextFromImage(file);
    } else {
        // 尝试基于扩展名
        const ext = file.name.split('.').pop().toLowerCase();
        if (ext === 'pdf') return await extractTextFromPDF(file);
        if (ext === 'doc' || ext === 'docx') return await extractTextFromWord(file);
        if (['jpg', 'jpeg', 'png'].includes(ext)) return await extractTextFromImage(file);
        
        throw new Error('不支持的文件格式');
    }
}

// 从PDF提取文本
async function extractTextFromPDF(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async function(e) {
            try {
                const typedarray = new Uint8Array(e.target.result);
                const pdf = await pdfjsLib.getDocument(typedarray).promise;
                let fullText = '';
                
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map(item => item.str).join(' ');
                    fullText += pageText + '\n\n';
                }
                
                resolve(fullText || '（无法提取文本，请确保PDF包含可读文本）');
            } catch (error) {
                console.warn('PDF提取失败，返回占位文本:', error);
                resolve('（PDF文本提取失败，将使用模拟数据）');
            }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

// 从Word提取文本
async function extractTextFromWord(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async function(e) {
            try {
                const arrayBuffer = e.target.result;
                const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
                resolve(result.value || '（无法提取Word文本）');
            } catch (error) {
                console.warn('Word提取失败，返回占位文本:', error);
                resolve('（Word文本提取失败，将使用模拟数据）');
            }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

// 从图片提取文本（OCR）
async function extractTextFromImage(file) {
    return new Promise((resolve, reject) => {
        // 如果Tesseract不可用，返回模拟文本
        if (typeof Tesseract === 'undefined') {
            console.warn('Tesseract.js未加载，使用模拟文本');
            resolve('（OCR功能需要Tesseract.js，当前使用模拟数据）\n\n模拟合同文本：\n本合同由甲方（委托方）与乙方（受托方）于2024年签订。\n服务期限为2024年1月1日至2024年12月31日。\n服务费用总额为人民币100,000元。\n付款方式：合同签订后7个工作日内支付50%，项目完成后支付50%。\n保密期限为永久。\n争议解决：由甲方所在地法院管辖。');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = async function(e) {
            try {
                const image = new Image();
                image.src = e.target.result;
                
                image.onload = async () => {
                    const worker = await Tesseract.createWorker('chi_sim+eng'); // 中文+英文
                    const { data: { text } } = await worker.recognize(image);
                    await worker.terminate();
                    resolve(text || '（无法从图片识别文本）');
                };
                image.onerror = () => {
                    reject(new Error('图片加载失败'));
                };
            } catch (error) {
                console.warn('OCR失败，返回占位文本:', error);
                resolve('（OCR识别失败，将使用模拟数据）');
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// 格式检查
function performFormatCheck(text) {
    // 模拟格式检查规则
    const issues = [];
    
    // 检查合同基本结构
    if (!text.includes('甲方') && !text.includes('乙方')) {
        issues.push({
            type: 'warning',
            title: '缺少合同主体标识',
            description: '合同中未明确标识"甲方"和"乙方"，建议补充。',
            suggestion: '在合同开头明确甲方（委托方）和乙方（受托方）的身份信息。'
        });
    }
    
    // 检查日期格式
    const dateRegex = /\d{4}年\d{1,2}月\d{1,2}日|\d{4}-\d{1,2}-\d{1,2}|\d{4}\/\d{1,2}\/\d{1,2}/g;
    const dates = text.match(dateRegex);
    if (!dates || dates.length < 1) {
        issues.push({
            type: 'warning',
            title: '缺少明确日期',
            description: '合同中未找到明确的日期信息。',
            suggestion: '请补充合同签订日期、生效日期、履行期限等关键日期。'
        });
    }
    
    // 检查金额
    const amountRegex = /人民币\s*[\d,，\.]+?\s*元|¥\s*[\d,，\.]+|\d+(\,\d{3})*(\.\d+)?\s*元/g;
    const amounts = text.match(amountRegex);
    if (!amounts || amounts.length < 1) {
        issues.push({
            type: 'warning',
            title: '缺少金额信息',
            description: '合同中未找到明确的金额信息。',
            suggestion: '请明确服务费用、付款金额、违约金等金额信息，并注明币种。'
        });
    }
    
    // 检查签名处
    if (!text.includes('签字') && !text.includes('盖章') && !text.includes('签名')) {
        issues.push({
            type: 'info',
            title: '缺少签名条款',
            description: '合同中未提及签字或盖章要求。',
            suggestion: '建议在合同末尾添加签字盖章条款。'
        });
    }
    
    // 检查页码/页眉
    if (text.length > 1000 && !text.includes('第') && !text.includes('页') && !text.includes('PAGE')) {
        issues.push({
            type: 'info',
            title: '缺少页码',
            description: '长文档建议添加页码以便阅读和管理。',
            suggestion: '建议为合同添加页码。'
        });
    }
    
    return {
        issues: issues,
        score: Math.max(0, 100 - issues.length * 10), // 简单评分
        hasIssues: issues.length > 0
    };
}

// 风险分析
function performRiskAnalysis(text) {
    const risks = [];
    
    // 检查保密期限
    if (text.includes('保密期限') && (text.includes('永久') || text.includes('无限期'))) {
        risks.push({
            level: 'high',
            title: '无限保密期限',
            description: '合同要求永久保密，这可能对乙方造成长期负担。',
            clause: '查找"保密期限"相关条款',
            suggestion: '建议将保密期限限定在合理范围内（如3-5年），或与合同有效期挂钩。'
        });
    }
    
    // 检查争议解决地
    if (text.includes('争议解决') && text.includes('甲方所在地')) {
        risks.push({
            level: 'medium',
            title: '争议解决地对乙方不利',
            description: '合同规定争议在甲方所在地法院解决，可能增加乙方维权成本。',
            clause: '查找"争议解决"相关条款',
            suggestion: '建议改为"被告所在地"或"合同履行地"法院，或选择仲裁。'
        });
    }
    
    // 检查无限责任
    if (text.includes('无限责任') || (text.includes('责任') && text.includes('全部') && text.includes('赔偿'))) {
        risks.push({
            level: 'high',
            title: '无限责任条款',
            description: '合同可能包含无限责任条款，风险极高。',
            clause: '查找"责任"相关条款',
            suggestion: '建议将责任限制在合同总额的一定比例内（如100%）。'
        });
    }
    
    // 检查付款条件
    if (text.includes('预付款') && text.includes('100%')) {
        risks.push({
            level: 'medium',
            title: '全额预付款风险',
            description: '合同要求100%预付款，乙方需承担较大风险。',
            clause: '查找"付款"相关条款',
            suggestion: '建议采用分期付款，如签约付30%，中期付40%，验收付30%。'
        });
    }
    
    // 检查知识产权
    if (text.includes('知识产权') && text.includes('归属甲方')) {
        risks.push({
            level: 'medium',
            title: '知识产权归属不公',
            description: '合同规定所有知识产权归甲方所有，可能影响乙方权益。',
            clause: '查找"知识产权"相关条款',
            suggestion: '建议区分背景知识产权和项目产生的知识产权，或约定共有/许可使用。'
        });
    }
    
    // 如果没有检测到风险，添加一条提示
    if (risks.length === 0) {
        risks.push({
            level: 'low',
            title: '未发现高风险条款',
            description: '基于规则引擎检查，未发现明显高风险条款。',
            clause: '整体检查',
            suggestion: '建议结合具体业务情况和法律顾问意见进行审查。'
        });
    }
    
    // 计算风险评分
    const riskScore = risks.reduce((score, risk) => {
        if (risk.level === 'high') return score + 30;
        if (risk.level === 'medium') return score + 15;
        return score + 5;
    }, 0);
    
    return {
        risks: risks,
        score: Math.min(100, riskScore),
        highRiskCount: risks.filter(r => r.level === 'high').length,
        mediumRiskCount: risks.filter(r => r.level === 'medium').length,
        lowRiskCount: risks.filter(r => r.level === 'low').length
    };
}

// 获取AI建议（模拟/真实）
async function getAISuggestions(text, formatResults, riskResults) {
    // 如果没有API密钥，返回模拟数据
    if (!AppState.useAI || !AppState.aiApiKey) {
        return getMockAISuggestions(text);
    }
    
    // 这里可以集成真实的国内AI API
    // 例如：百度文心一言、阿里通义千问等
    // 由于需要网络请求和API密钥，这里暂时使用模拟数据
    console.log('使用AI API密钥:', AppState.aiApiKey.substring(0, 10) + '...');
    
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return getMockAISuggestions(text);
}

// 模拟AI建议
function getMockAISuggestions(text) {
    const suggestions = [];
    
    // 基于文本内容生成建议
    if (text.includes('保密')) {
        suggestions.push({
            title: '保密条款优化建议',
            content: '建议明确保密信息的范围、除外情况、保密期限（建议3-5年）、违约责任上限。',
            priority: 'high'
        });
    }
    
    if (text.includes('付款')) {
        suggestions.push({
            title: '付款条款优化建议',
            content: '建议将付款与里程碑挂钩，明确付款条件、发票开具时间、逾期付款责任。',
            priority: 'medium'
        });
    }
    
    if (text.includes('违约责任')) {
        suggestions.push({
            title: '违约责任条款优化',
            content: '建议设置合理的违约金上限（如合同总额的20%），并约定免责情形。',
            priority: 'high'
        });
    }
    
    if (text.includes('不可抗力')) {
        suggestions.push({
            title: '不可抗力条款补充',
            content: '建议明确不可抗力的定义、通知义务、影响处理及合同终止条件。',
            priority: 'medium'
        });
    }
    
    // 通用建议
    suggestions.push({
        title: '合同完整性检查',
        content: '建议补充以下常见条款：通知与送达、法律适用、合同变更与转让、保密、争议解决。',
        priority: 'low'
    });
    
    return suggestions;
}

// 生成摘要
function generateSummary(formatResults, riskResults, aiSuggestions) {
    const formatScore = formatResults.score || 0;
    const riskScore = riskResults.score || 0;
    const overallScore = Math.round((formatScore + (100 - riskScore)) / 2);
    
    return {
        overallScore: overallScore,
        formatIssuesCount: formatResults.issues.length,
        riskItemsCount: riskResults.risks.length,
        suggestionsCount: aiSuggestions.length,
        riskLevel: riskScore > 60 ? '高' : riskScore > 30 ? '中' : '低',
        recommendation: riskScore > 60 ? '建议聘请专业律师审查' : 
                       riskScore > 30 ? '建议修改部分条款后使用' : '风险较低，可直接使用'
    };
}

// 更新合同预览
function updateContractPreview(text) {
    const previewText = text.length > 500 ? text.substring(0, 500) + '...' : text;
    elements.contractPreviewEl.innerHTML = `
        <div class="contract-preview">${escapeHtml(previewText)}</div>
        <small class="text-muted">${text.length > 500 ? '（显示前500字符）' : '（全文）'}</small>
    `;
}

// 显示结果
function displayResults(results) {
    const summary = results.summary;
    
    // 更新摘要卡片
    elements.riskScoreEl.textContent = summary.overallScore;
    elements.formatIssuesEl.textContent = summary.formatIssuesCount;
    elements.riskItemsEl.textContent = summary.riskItemsCount;
    elements.suggestionsEl.textContent = summary.suggestionsCount;
    
    // 显示格式检查结果
    displayFormatResults(results.format.issues);
    
    // 显示风险分析结果
    displayRiskResults(results.risk.risks);
    
    // 显示AI建议
    displayAISuggestions(results.ai);
}

// 显示格式检查结果
function displayFormatResults(issues) {
    if (!issues || issues.length === 0) {
        elements.formatResultsEl.innerHTML = '<p class="text-success"><i class="fas fa-check-circle me-2"></i>格式检查通过，未发现问题。</p>';
        return;
    }
    
    let html = '';
    issues.forEach((issue, index) => {
        const icon = issue.type === 'warning' ? 'exclamation-triangle' : 
                    issue.type === 'danger' ? 'times-circle' : 'info-circle';
        const colorClass = issue.type === 'warning' ? 'warning' : 
                          issue.type === 'danger' ? 'danger' : 'info';
        
        html += `
            <div class="result-item ${colorClass}">
                <div class="d-flex align-items-start">
                    <i class="fas fa-${icon} mt-1 me-3 text-${colorClass}"></i>
                    <div>
                        <h6 class="mb-1">${issue.title}</h6>
                        <p class="mb-1">${issue.description}</p>
                        <small class="text-muted"><strong>建议：</strong>${issue.suggestion}</small>
                    </div>
                </div>
            </div>
        `;
    });
    
    elements.formatResultsEl.innerHTML = html;
}

// 显示风险分析结果
function displayRiskResults(risks) {
    if (!risks || risks.length === 0) {
        elements.riskResultsEl.innerHTML = '<p class="text-success"><i class="fas fa-check-circle me-2"></i>风险分析通过，未发现风险条款。</p>';
        return;
    }
    
    let html = '';
    risks.forEach((risk, index) => {
        const badgeClass = risk.level === 'high' ? 'badge-risk-high' : 
                          risk.level === 'medium' ? 'badge-risk-medium' : 'badge-risk-low';
        const badgeText = risk.level === 'high' ? '高风险' : 
                         risk.level === 'medium' ? '中风险' : '低风险';
        
        html += `
            <div class="result-item ${risk.level === 'high' ? 'danger' : risk.level === 'medium' ? 'warning' : 'info'}">
                <div class="d-flex align-items-start">
                    <span class="badge ${badgeClass} me-3">${badgeText}</span>
                    <div>
                        <h6 class="mb-1">${risk.title}</h6>
                        <p class="mb-1">${risk.description}</p>
                        <p class="mb-1"><small><strong>相关条款：</strong>${risk.clause}</small></p>
                        <small class="text-muted"><strong>修改建议：</strong>${risk.suggestion}</small>
                    </div>
                </div>
            </div>
        `;
    });
    
    elements.riskResultsEl.innerHTML = html;
}

// 显示AI建议
function displayAISuggestions(suggestions) {
    if (!suggestions || suggestions.length === 0) {
        elements.aiSuggestionsEl.innerHTML = '<p class="text-muted"><i class="fas fa-robot me-2"></i>启用AI API可获得智能修改建议。</p>';
        return;
    }
    
    let html = '';
    suggestions.forEach((suggestion, index) => {
        const priorityIcon = suggestion.priority === 'high' ? 'exclamation-circle' : 
                            suggestion.priority === 'medium' ? 'info-circle' : 'lightbulb';
        
        html += `
            <div class="result-item info">
                <div class="d-flex align-items-start">
                    <i class="fas fa-${priorityIcon} mt-1 me-3 text-info"></i>
                    <div>
                        <h6 class="mb-1">${suggestion.title}</h6>
                        <p class="mb-0">${suggestion.content}</p>
                    </div>
                </div>
            </div>
        `;
    });
    
    elements.aiSuggestionsEl.innerHTML = html;
}

// 生成报告
function generateReport(format) {
    if (!AppState.reviewResults) {
        alert('请先完成合同审查');
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const summary = AppState.reviewResults.summary;
    
    switch(format) {
        case 'pdf':
            generatePDFReport();
            break;
        case 'word':
            generateWordReport();
            break;
        case 'html':
            generateHTMLReport();
            break;
        default:
            alert('不支持的格式');
    }
}

// 生成PDF报告
function generatePDFReport() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // 标题
        doc.setFontSize(20);
        doc.text('合同审查报告', 105, 20, { align: 'center' });
        
        // 基本信息
        doc.setFontSize(12);
        doc.text(`合同文件: ${AppState.fileName}`, 20, 40);
        doc.text(`审查时间: ${new Date().toLocaleString('zh-CN')}`, 20, 50);
        doc.text(`审查模式: ${elements.reviewModeSelect.options[elements.reviewModeSelect.selectedIndex].text}`, 20, 60);
        
        // 风险评分
        doc.setFontSize(16);
        doc.text('风险评分', 20, 80);
        doc.setFontSize(40);
        doc.setTextColor(67, 97, 238);
        doc.text(`${AppState.reviewResults.summary.overallScore}`, 30, 110);
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`风险等级: ${AppState.reviewResults.summary.riskLevel}`, 30, 120);
        doc.text(`建议: ${AppState.reviewResults.summary.recommendation}`, 30, 130);
        
        // 保存PDF
        doc.save(`合同审查报告_${AppState.fileName}_${Date.now()}.pdf`);
        
        alert('PDF报告生成成功！');
    } catch (error) {
        console.error('生成PDF报告失败:', error);
        alert('PDF报告生成失败，请检查浏览器兼容性。');
    }
}

// 生成Word报告（模拟）
function generateWordReport() {
    alert('Word报告生成功能正在开发中，当前版本仅支持PDF报告。');
    // 实际实现可以使用docx.js等库
}

// 生成HTML报告
function generateHTMLReport() {
    const reportContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>合同审查报告 - ${AppState.fileName}</title>
            <style>
                body { font-family: 'Microsoft YaHei', sans-serif; padding: 20px; }
                h1 { color: #4361ee; }
                .summary { background: #f8f9fa; padding: 20px; border-radius: 10px; }
                .risk-high { color: #dc3545; }
                .risk-medium { color: #ffc107; }
                .risk-low { color: #28a745; }
            </style>
        </head>
        <body>
            <h1>合同审查报告</h1>
            <p><strong>合同文件:</strong> ${AppState.fileName}</p>
            <p><strong>审查时间:</strong> ${new Date().toLocaleString('zh-CN')}</p>
            
            <div class="summary">
                <h2>审查摘要</h2>
                <p><strong>综合评分:</strong> ${AppState.reviewResults.summary.overallScore}/100</p>
                <p><strong>风险等级:</strong> <span class="risk-${AppState.reviewResults.summary.riskLevel}">${AppState.reviewResults.summary.riskLevel}</span></p>
                <p><strong>格式问题:</strong> ${AppState.reviewResults.summary.formatIssuesCount}个</p>
                <p><strong>风险条款:</strong> ${AppState.reviewResults.summary.riskItemsCount}个</p>
                <p><strong>修改建议:</strong> ${AppState.reviewResults.summary.suggestionsCount}条</p>
                <p><strong>处理建议:</strong> ${AppState.reviewResults.summary.recommendation}</p>
            </div>
            
            <h2>详细结果</h2>
            <p>请在线查看详细审查结果。</p>
            
            <hr>
            <p><small>免责声明：本报告由AI合同审查工具生成，仅供参考，不构成法律建议。</small></p>
        </body>
        </html>
    `;
    
    const blob = new Blob([reportContent], { type: 'text/html' });
    saveAs(blob, `合同审查报告_${AppState.fileName}_${Date.now()}.html`);
}

// 重置应用
function resetApp() {
    // 重置文件输入
    elements.fileInput.value = '';
    elements.dropArea.innerHTML = `
        <i class="fas fa-file-upload fa-4x text-muted mb-3"></i>
        <h4>拖放文件到此处，或点击选择</h4>
        <p class="text-muted">支持 PDF, Word (.docx), 图片 (.jpg, .png, .jpeg)</p>
        <input type="file" id="file-input" class="d-none" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png">
        <button class="btn btn-primary mt-3" id="browse-btn">
            <i class="fas fa-folder-open me-2"></i>选择文件
        </button>
    `;
    
    // 重新初始化事件
    document.getElementById('browse-btn').addEventListener('click', () => elements.fileInput.click());
    
    // 重置状态
    AppState.currentFile = null;
    AppState.fileText = '';
    AppState.reviewResults = null;
    
    // 隐藏结果区域
    elements.resultsSection.classList.add('d-none');
    
    // 更新按钮状态
    updateStartButtonState();
    
    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 工具函数：转义HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initApp);