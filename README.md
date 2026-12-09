# 宅境 · 扫房出效果图工作流

面向产品运营的手机端演示应用：客户扫描房屋 → 自动生成 CAD 尺寸平面图 → 生成三维空间 → 上传风格参考 + AI 对话 → 输出空间效果图。

## 工作流

1. **扫房**：模拟手机环拍，重建点云并生成户型
2. **CAD 平面图**：带毫米级尺寸标注的可交互平面图
3. **三维空间**：由平面图挤出墙体与层高，可旋转查看
4. **AI 工作室**：上传喜欢的空间效果图 / 选择风格预设，对话调整
5. **效果图库**：查看基于三维空间生成的效果预览

> 当前为可交互产品演示：扫描、CAD 重建与 AI 出图使用本地模拟管线，结构已按真实 API 可替换方式拆分（见 `src/lib/mockAi.ts`）。

## 本地运行

```bash
npm install
npm run dev
```

```bash
npm run build
```

## 技术栈

- React + TypeScript + Vite
- React Router（手机端流程页）
- Three.js / React Three Fiber（三维空间）
- 本地状态工作流（`ProjectContext`）

## 目录

```
src/
  pages/          # 首页 / 扫房 / 平面 / 三维 / 工作室 / 图库
  components/     # CAD、三维、布局、步骤条
  context/        # 项目与工作流状态
  data/           # 示例户型与风格预设
  lib/mockAi.ts   # 可替换的 AI / 扫描模拟层
```
