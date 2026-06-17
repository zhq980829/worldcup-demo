# 分享图生成工作流

当前分享图目标不是简单比分卡，而是接近体育赛事海报：两队球员对峙、强冲突视觉、比分和宣传语叠加。

## 生成流程

1. Gemini 在 `/api/match` 中输出：
   - `posterSlogan`：分享图宣传语
   - `headline`：结果标题
   - `predictionReason`：预测依据

2. 前端调用 `createMatchPosterDataUrl`。

3. 海报生成器先请求 AI 主视觉：
   - 两名泛化职业球员
   - 分别穿双方国家队配色球衣
   - 近距离对峙
   - 球场灯光和虚化观众
   - 不生成真实知名球员肖像，降低肖像和版权风险

4. Canvas 叠加：
   - 顶部品牌：World Cup Prediction
   - 比赛轮次和战术
   - Gemini 宣传语
   - 比分
   - 双方队名和国旗
   - 冲突关系文案
   - seekeeAI 标识

5. 如果 AI 主视觉加载失败：
   - 回退到 Canvas 渐变背景
   - 回退到双圆形球员头像
   - 保证下载图片功能不中断

## 当前文件

- `src/utils/poster.ts`
- `api/match.ts`

## 后续可升级点

- 把图片生成迁移到服务端，避免浏览器跨域和生成延迟问题
- 将主视觉缓存到对象存储，避免重复生成
- 为不同对阵自动选择构图模板
- 对主视觉生成增加安全审核和失败重试
- 将 `posterSlogan` 拆成单独 prompt，做 A/B 测试
