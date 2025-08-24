# Silly Tavern 自动重试脚本 (Auto-Regen Script)

一个简单的 Silly Tavern 扩展脚本，当 AI 的回复中未包含指定的关键词时，会自动触发重新生成，直到成功或达到最大重试次数。

A simple Silly Tavern extension script that automatically regenerates AI responses until a specific keyword is detected, or until the maximum number of retries is reached.

## ✨ 功能 (Features)

- **关键词检测**: 只有当 AI 的回复包含你设定的关键词 (如 `【完成输出】`) 时，才停止生成。
- **自动重试**: 如果未检测到关键词，脚本会自动点击“重新生成”按钮。
- **防止无限循环**: 内置最大重试次数，避免在模型持续无法满足要求时耗尽 API 额度。
- **用户友好提示**: 在 Silly Tavern 聊天界面显示清晰的系统消息，告知你脚本正在做什么。
- **智能识别**: 能够区分脚本触发的重试和用户手动点击的重试，避免逻辑混乱。


