# 宅境 · 把网上效果图放到我家

面向产品运营的手机端演示：网上收藏好看的效果图 → 回家扫房生成 CAD / 三维 → 上传参考图深度出图 → AI 对话（光影重绘 / 精准重绘）改到合适。

灵感对齐仙宫 / TurbuLAB 工作流（深度出图、光影重绘、精准重绘、质感增强），演示层在 `src/lib/xianggong.ts`，可替换为 ComfyUI API。

## 工作流

1. **扫房**：模拟手机环拍，重建点云并生成户型
2. **CAD 平面图**：带毫米级尺寸标注的可交互平面图
3. **三维空间**：由平面图挤出墙体与层高，可旋转查看
4. **放到我家**：上传/点选喜欢的效果图，深度出图并对比参考
5. **AI 修改**：快捷指令或对话触发光影重绘 / 精准重绘
6. **效果图库**：下载最终效果图
7. **选料区**：按最终效果自动生成独立用料表，点进材料查看商家介绍与报价

> 当前为可交互产品演示：扫描与出图为本地模拟管线（`src/lib/mockAi.ts`），便于后续接真实 ComfyUI / 扫描服务。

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
