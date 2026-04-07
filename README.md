# AI合同审查工具(国内版)

基于纯前端技术的智能合同审查工具，支持合同上传、格式检查、风险提示、报告生成等功能，集成国内AI API（如文心一言）。

## 功能特性

### 核心功能
- **多格式上传**：支持PDF、Word、图片格式，自动提取文本
- **智能格式检查**：检查合同结构、日期格式、金额单位等
- **风险提示**：基于规则引擎识别高风险条款
- **AI智能建议**：集成国内AI大模型提供修改建议
- **报告生成**：一键生成PDF/Word/HTML格式审查报告
- **合同模板库**：提供常见合同模板下载和比对

### 技术特点
- **纯前端实现**：HTML/CSS/JavaScript，无需后端服务
- **离线可用**：基础功能无需网络连接
- **AI集成**：支持百度文心一言、阿里通义千问等国内AI API
- **响应式设计**：支持桌面和移动端访问
- **开源免费**：代码完全开源，可自定义部署

## 快速开始

### 在线体验
访问 [GitHub Pages 部署地址](https://rickzeke.github.io/ai-contract-review-001/) 立即体验。

### 本地运行
1. 克隆项目
```bash
git clone https://github.com/rickzeke/ai-contract-review-001.git
cd ai-contract-review-001
```

2. 使用本地服务器运行
```bash
# 使用Python
python -m http.server 8000

# 或使用Node.js
npx serve .
```

3. 在浏览器中访问 `http://localhost:8000`

## 使用指南

### 1. 上传合同
- 点击首页"立即上传合同"按钮
- 拖放文件或点击选择文件
- 支持格式：PDF (.pdf), Word (.doc, .docx), 图片 (.jpg, .jpeg, .png)

### 2. 配置审查选项
- **审查模式**：快速审查（仅格式检查）、标准审查（格式+风险提示）、深度审查（格式+风险+条款比对）
- **AI API密钥**（可选）：输入百度文心一言或阿里通义千问的API密钥，启用AI智能建议
- **输出格式**：选择报告输出格式（HTML、PDF、Word）

### 3. 查看审查结果
- **风险评分**：0-100分，分数越低风险越小
- **格式问题**：检查合同格式规范性
- **风险条款**：识别高风险条款并提供修改建议
- **AI建议**：基于AI模型的智能优化建议

### 4. 生成报告
- **PDF报告**：下载PDF格式完整报告
- **Word报告**：下载Word格式报告（演示版）
- **HTML报告**：保存网页格式报告

## 模板库使用

访问 `/templates.html` 或点击导航栏"模板库"：
- 浏览常用合同模板（劳动合同、服务协议、保密协议等）
- 在线预览模板内容
- 下载模板文件（基础文本版本）

## 技术架构

### 前端技术栈
- **HTML5**：语义化标签，响应式布局
- **CSS3**：Flexbox/Grid布局，CSS变量，动画效果
- **JavaScript (ES6+)**：模块化编程，异步处理
- **Bootstrap 5**：响应式UI框架
- **第三方库**：
  - PDF.js：PDF文件解析和渲染
  - Mammoth.js：Word文档解析
  - Tesseract.js：OCR图片文字识别
  - jsPDF：PDF文件生成

### 文件处理流程
```
文件上传 → 格式识别 → 文本提取 → 规则检查 → AI分析 → 报告生成
    ↓          ↓           ↓          ↓         ↓         ↓
   PDF       PDF.js     PDF文本    格式规则   AI API    jsPDF
   Word     Mammoth.js  Word文本   风险规则   本地模拟   HTML导出
   图片     Tesseract.js  OCR文本  条款比对            Word模拟
```

### AI集成方案
1. **本地规则引擎**：基于正则表达式和规则库的格式检查和风险提示
2. **国内AI API**：支持百度文心一言、阿里通义千问等国内大模型
3. **模拟AI模式**：未提供API密钥时使用本地模拟数据

## 部署指南

### GitHub Pages 部署
1. Fork 或克隆本项目到你的GitHub仓库
2. 进入仓库设置 → Pages
3. 选择部署分支（main/master）和根目录
4. 访问 `https://[你的用户名].github.io/[仓库名]/`

### 自定义域名
1. 在域名服务商处添加CNAME记录指向GitHub Pages
2. 在仓库设置中配置自定义域名
3. 启用HTTPS（自动提供）

### 本地服务器部署
```bash
# 使用任何静态文件服务器
npm install -g serve
serve -s .
```

## 开发指南

### 项目结构
```
ai-contract-review-001/
├── index.html          # 主页面
├── style.css           # 样式文件
├── script.js           # 主JavaScript逻辑
├── templates.html      # 模板库页面
├── pricing.html        # 价格方案页面
├── README.md           # 项目说明
├── .github/
│   └── workflows/
│       └── deploy.yml  # GitHub Actions部署配置
└── assets/             # 静态资源（可选）
```

### 添加新功能
1. **添加新的格式检查规则**：在 `script.js` 的 `performFormatCheck` 函数中添加新规则
2. **扩展风险分析**：在 `performRiskAnalysis` 函数中添加新的风险识别逻辑
3. **集成新的AI服务**：修改 `getAISuggestions` 函数，添加新的API调用
4. **添加新的合同模板**：在 `templates.html` 中添加新的模板卡片

### 测试方法
- 手动测试：上传不同格式的测试文件
- 功能测试：验证各功能模块正常工作
- 兼容性测试：在不同浏览器和设备上测试

## API集成

### 国内AI服务商
1. **百度文心一言**
   - 申请地址：https://cloud.baidu.com/product/wenxin
   - 文档：https://cloud.baidu.com/doc/WENXINWORKSHOP/s/Nlks5zkzu

2. **阿里通义千问**
   - 申请地址：https://dashscope.aliyun.com/
   - 文档：https://help.aliyun.com/zh/dashscope/

3. **其他国内大模型**
   - 讯飞星火：https://xinghuo.xfyun.cn/
   - 智谱AI：https://open.bigmodel.cn/

### 使用示例
```javascript
// 集成文心一言API示例（需实际实现）
async function callWenxinAPI(text, apiKey) {
    const response = await fetch('https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            messages: [
                {
                    role: 'user',
                    content: `请分析以下合同文本并提供修改建议：${text}`
                }
            ]
        })
    });
    return await response.json();
}
```

## 免责声明

**重要提示**：
1. 本工具仅提供技术辅助和参考意见，不构成法律建议
2. 对于因使用本工具产生的任何后果，开发者不承担法律责任
3. 重大合同或涉及重要权益的事项，请务必咨询专业律师
4. AI分析结果可能存在误差，请结合人工判断使用

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 贡献指南

欢迎贡献代码、提交问题或建议新功能：

1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 更新日志

### v1.0.0 (2024-01)
- 初始版本发布
- 基础合同上传和文本提取功能
- 格式检查和风险提示规则引擎
- AI集成框架（支持国内API）
- 响应式用户界面
- GitHub Pages自动部署

## 联系与支持

- 问题反馈：GitHub Issues
- 功能建议：GitHub Discussions
- 邮件联系：contact@example.com

## 致谢

感谢以下开源项目的支持：
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF渲染库
- [Mammoth.js](https://github.com/mwilliamson/mammoth.js) - Word文档解析
- [Tesseract.js](https://github.com/naptha/tesseract.js) - OCR文字识别
- [Bootstrap](https://getbootstrap.com/) - CSS框架
- [jsPDF](https://github.com/parallax/jsPDF) - PDF生成库