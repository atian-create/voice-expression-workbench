# 说清楚｜语音表达工作台

简体中文 · [English](README_EN.md)

一个面向自媒体创作者的实时语音表达练习工作台。

![语音表达工作台的停顿提示与实时转写](screenshots/desktop-pause-state.png)

## 已实现

- Chrome 浏览器中文连续语音识别与实时转写
- 6 秒无新语音后出现不遮挡内容的“继续表达 / 结束本次表达”轻提示；重新开口会自动消失
- 停顿记录、口头禅标记、实时语速与大纲进度
- 根据已说内容动态提示下一步表达方向
- 完成后的字数、语速、停顿和内容建议
- 不开启麦克风也能走通完整流程的体验示例
- 桌面与移动端自适应布局

## 运行

```bash
npm install
npm run dev
```

建议使用 Chrome，并允许页面访问麦克风。Web Speech API 的识别可用性取决于浏览器与网络环境。

## 使用方法

1. 选择一个练习主题并允许 Chrome 使用麦克风。
2. 按大纲自然表达，页面会实时转写并标记停顿和口头禅。
3. 停顿超过 6 秒时，选择继续表达或结束本次练习。
4. 查看字数、语速、停顿和下一步建议。

## 复制给 Agent

```text
请帮我克隆 https://github.com/atian-create/voice-expression-workbench，阅读 README，安装依赖并在 Chrome 中本地启动。先用无麦克风体验示例验证完整流程。
```

## License

[MIT](LICENSE)
