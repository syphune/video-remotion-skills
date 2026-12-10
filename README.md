# video-remotion-skills

Tập hợp các Agent Skill để làm video bằng [Remotion](https://www.remotion.dev/).

Mỗi skill là một thư mục có `SKILL.md` (frontmatter `name` + `description`) và các file tham chiếu đi kèm. Cài bằng cách chép cả thư mục skill vào thư mục skills của agent (ví dụ `~/.claude/skills/`).

## Danh sách skill

| Skill | Mô tả |
| --- | --- |
| [creative-knowledge-video](creative-knowledge-video/SKILL.md) | Biến một chủ đề, câu hỏi kỹ thuật hoặc tài liệu thành video giáo dục ngắn (TikTok/Shorts/Reels) bằng Remotion: nghiên cứu, brainstorm concept, kịch bản, storyboard, dựng motion graphics, tự phê bình và sửa. Lời đọc tiếng Việt: bảng quy đổi thuật ngữ sang cách đọc, script chuyển chữ hiển thị thành chữ đọc và kiểm tra bằng nhận dạng giọng nói (`references/vi-tts.md`). Có quy tắc tiết kiệm RAM khi render. |
